<?php

namespace App\Services;

use App\Enums\ApplicationResult;
use App\Enums\ApplicationSource;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\Department;
use App\Models\Entity;
use App\Models\InterviewRound;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/**
 * Hiring reports. Each one returns a table: columns plus rows, ready to show or download as CSV.
 */
class ReportService
{
    /** Detail reports list every record; this caps what one request returns (the table pages through it). */
    private const DETAIL_LIMIT = 5000;

    public const REPORTS = [
        'by-entity' => 'Applications by entity',
        'by-role' => 'Role-wise',
        'applications' => 'Application-wise',
        'candidates' => 'Candidate-wise',
        'interviews' => 'Interview-wise',
        'by-department' => 'Applications by department',
        'by-source' => 'Applications by source',
        'referrals' => 'Referrals by entity',
        'time-to-shortlist' => 'Time to shortlist',
        'selections' => 'Selections by entity',
    ];

    /**
     * @param  array{from?: ?string, to?: ?string, entity?: ?string}  $filters
     * @return array{title: string, columns: list<array{key: string, label: string}>, rows: list<array<string, mixed>>}
     */
    public function run(string $report, array $filters): array
    {
        $base = fn () => $this->base($filters);

        $result = match ($report) {
            'by-entity' => $this->groupedByEntity($base, fn (Builder $query) => [
                'total' => (clone $query)->count(),
                'shortlisted' => (clone $query)->whereNotNull('shortlisted_at')->count(),
                'selected' => (clone $query)->where('result', ApplicationResult::Selected)->count(),
            ], [['total', 'Applications'], ['shortlisted', 'Shortlisted'], ['selected', 'Selected']]),
            'by-role' => $this->byRole($base),
            'applications' => $this->applicationList($base),
            'candidates' => $this->candidateList($base),
            'interviews' => $this->interviewList($filters),
            'by-department' => $this->byDepartment($base),
            'by-source' => $this->bySource($base),
            'referrals' => $this->groupedByEntity($base, fn (Builder $query) => [
                'referred' => (clone $query)->where('referred', true)->count(),
                'referred_selected' => (clone $query)->where('referred', true)->where('result', ApplicationResult::Selected)->count(),
            ], [['referred', 'Referred applications'], ['referred_selected', 'Referred and selected']]),
            'time-to-shortlist' => $this->timeToShortlist($base),
            'selections' => $this->groupedByEntity($base, fn (Builder $query) => [
                'selected' => (clone $query)->where('result', ApplicationResult::Selected)->count(),
                'not_selected' => (clone $query)->where('result', ApplicationResult::NotSelected)->count(),
            ], [['selected', 'Selected'], ['not_selected', 'Not selected']]),
            default => abort(404),
        };

        return ['title' => self::REPORTS[$report]] + $result;
    }

    private function base(array $filters): Builder
    {
        return Application::query()
            ->when(filled($filters['from'] ?? null), fn ($query) => $query->whereDate('applied_at', '>=', $filters['from']))
            ->when(filled($filters['to'] ?? null), fn ($query) => $query->whereDate('applied_at', '<=', $filters['to']))
            ->when(filled($filters['entity'] ?? null), fn ($query) => $query->forEntity($filters['entity']));
    }

    /**
     * @param  callable(): Builder  $base
     * @param  callable(Builder): array<string, int>  $metrics
     * @param  list<array{0: string, 1: string}>  $columns
     */
    private function groupedByEntity(callable $base, callable $metrics, array $columns): array
    {
        $rows = Entity::query()->orderBy('sort_order')->get()->map(fn (Entity $entity) => ['name' => $entity->name] + $metrics($base()->where('entity_id', $entity->id)))->all();
        $general = $base()->whereNull('entity_id');

        if ((clone $general)->exists()) {
            $rows[] = ['name' => 'General applications'] + $metrics($general);
        }

        return [
            'columns' => array_merge([['key' => 'name', 'label' => 'Entity']], array_map(fn ($column) => ['key' => $column[0], 'label' => $column[1]], $columns)),
            'rows' => $rows,
        ];
    }

    private function byDepartment(callable $base): array
    {
        $counts = $base()->selectRaw('department_id, count(*) as total, sum(case when shortlisted_at is not null then 1 else 0 end) as shortlisted')
            ->groupBy('department_id')->get()->keyBy('department_id');
        $names = Department::query()->withTrashed()->pluck('name', 'id');

        return [
            'columns' => [['key' => 'name', 'label' => 'Department'], ['key' => 'total', 'label' => 'Applications'], ['key' => 'shortlisted', 'label' => 'Shortlisted']],
            'rows' => $counts->map(fn ($row, $id) => [
                'name' => $names[$id] ?? 'No department',
                'total' => (int) $row->total,
                'shortlisted' => (int) $row->shortlisted,
            ])->sortByDesc('total')->values()->all(),
        ];
    }

    private function bySource(callable $base): array
    {
        $counts = $base()->selectRaw('source, count(*) as total')->groupBy('source')->pluck('total', 'source');
        $sum = max(1, (int) $counts->sum());

        return [
            'columns' => [['key' => 'name', 'label' => 'Source'], ['key' => 'total', 'label' => 'Applications'], ['key' => 'share', 'label' => 'Share (%)']],
            'rows' => collect(ApplicationSource::cases())->map(fn (ApplicationSource $source) => [
                'name' => $source->label(),
                'total' => (int) ($counts[$source->value] ?? 0),
                'share' => (int) round(((int) ($counts[$source->value] ?? 0)) / $sum * 100),
            ])->all(),
        ];
    }

    private function timeToShortlist(callable $base): array
    {
        $rows = Entity::query()->orderBy('sort_order')->get()->map(function (Entity $entity) use ($base) {
            $pairs = $base()->where('entity_id', $entity->id)->whereNotNull('shortlisted_at')->get(['applied_at', 'shortlisted_at']);
            $days = $pairs->map(fn ($application) => Carbon::parse($application->applied_at)->diffInHours(Carbon::parse($application->shortlisted_at)) / 24)->sort()->values();

            return [
                'name' => $entity->name,
                'shortlisted' => $days->count(),
                'average_days' => $days->isEmpty() ? null : round($days->avg(), 1),
                'median_days' => $days->isEmpty() ? null : round($days->median(), 1),
            ];
        })->all();

        return [
            'columns' => [['key' => 'name', 'label' => 'Entity'], ['key' => 'shortlisted', 'label' => 'Shortlisted'], ['key' => 'average_days', 'label' => 'Average days'], ['key' => 'median_days', 'label' => 'Median days']],
            'rows' => $rows,
        ];
    }
    private function date(?\DateTimeInterface $value, string $format = 'd-m-Y'): ?string
    {
        return $value?->format($format);
    }

    /** One row per role: how far its applicants got. */
    private function byRole(callable $base): array
    {
        $groups = $base()->with(['jobPosting:id,title', 'department:id,name', 'entity:id,name', 'interviewRounds:id,application_id'])
            ->get()->groupBy(fn (Application $application) => $application->display_role.'|'.($application->entity?->name ?? 'General'));

        $rows = $groups->map(function ($items, $key) {
            [$role, $entity] = explode('|', $key, 2);

            return [
                'name' => $role,
                'entity' => $entity,
                'total' => $items->count(),
                'shortlisted' => $items->whereNotNull('shortlisted_at')->count(),
                'interviewed' => $items->filter(fn (Application $application) => $application->interviewRounds->isNotEmpty())->count(),
                'selected' => $items->where('result', ApplicationResult::Selected)->count(),
                'not_selected' => $items->where('result', ApplicationResult::NotSelected)->count(),
                'rejected' => $items->where('status', ApplicationStatus::Rejected)->count(),
            ];
        })->sortByDesc('total')->values()->all();

        return [
            'columns' => [
                ['key' => 'name', 'label' => 'Role'], ['key' => 'entity', 'label' => 'Entity'], ['key' => 'total', 'label' => 'Applications'],
                ['key' => 'shortlisted', 'label' => 'Shortlisted'], ['key' => 'interviewed', 'label' => 'Interviewed'],
                ['key' => 'selected', 'label' => 'Selected'], ['key' => 'not_selected', 'label' => 'Not selected'], ['key' => 'rejected', 'label' => 'Rejected'],
            ],
            'rows' => $rows,
        ];
    }

    /** One row per application, newest first. */
    private function applicationList(callable $base): array
    {
        $rows = $base()->with(['candidate:id,name,email,phone', 'jobPosting:id,title', 'department:id,name', 'entity:id,name'])
            ->withCount('interviewRounds')->latest('applied_at')->limit(self::DETAIL_LIMIT)->get()
            ->map(fn (Application $application) => [
                'name' => $application->candidate?->name ?? '—',
                'email' => $application->candidate?->email,
                'phone' => $application->candidate?->phone,
                'role' => $application->display_role,
                'entity' => $application->entity?->name ?? 'General',
                'department' => $application->department?->name,
                'source' => $application->source?->label(),
                'applied' => $this->date($application->applied_at),
                'status' => $application->status?->label(),
                'result' => $application->result?->label(),
                'referred' => $application->referred ? 'Yes' : 'No',
                'shortlisted' => $this->date($application->shortlisted_at),
                'rounds' => $application->interview_rounds_count,
            ])->all();

        return [
            'columns' => [
                ['key' => 'name', 'label' => 'Candidate'], ['key' => 'email', 'label' => 'Email'], ['key' => 'phone', 'label' => 'Phone'],
                ['key' => 'role', 'label' => 'Role'], ['key' => 'entity', 'label' => 'Entity'], ['key' => 'department', 'label' => 'Department'],
                ['key' => 'source', 'label' => 'Source'], ['key' => 'applied', 'label' => 'Applied'], ['key' => 'status', 'label' => 'Status'],
                ['key' => 'result', 'label' => 'Result'], ['key' => 'referred', 'label' => 'Referred'], ['key' => 'shortlisted', 'label' => 'Shortlisted on'],
                ['key' => 'rounds', 'label' => 'Rounds'],
            ],
            'rows' => $rows,
        ];
    }

    /** One row per candidate: everything they applied for in the period. */
    private function candidateList(callable $base): array
    {
        $rows = $base()->with(['candidate:id,name,email,phone', 'jobPosting:id,title', 'department:id,name', 'entity:id,name'])
            ->withCount('interviewRounds')->orderBy('applied_at')->get()
            ->groupBy('candidate_id')
            ->map(function ($items) {
                $latest = $items->sortByDesc('applied_at')->first();
                $candidate = $latest->candidate;

                return [
                    'name' => $candidate?->name ?? '—',
                    'email' => $candidate?->email,
                    'phone' => $candidate?->phone,
                    'applications' => $items->count(),
                    'roles' => $items->map->display_role->unique()->take(3)->implode(', ').($items->map->display_role->unique()->count() > 3 ? '…' : ''),
                    'entities' => $items->map(fn (Application $application) => $application->entity?->name ?? 'General')->unique()->implode(', '),
                    'first_applied' => $this->date($items->min('applied_at')),
                    'last_applied' => $this->date($latest->applied_at),
                    'rounds' => (int) $items->sum('interview_rounds_count'),
                    'selected' => $items->where('result', ApplicationResult::Selected)->count(),
                    'latest_status' => $latest->result?->label() ?? $latest->status?->label(),
                ];
            })->sortByDesc('applications')->values()->take(self::DETAIL_LIMIT)->all();

        return [
            'columns' => [
                ['key' => 'name', 'label' => 'Candidate'], ['key' => 'email', 'label' => 'Email'], ['key' => 'phone', 'label' => 'Phone'],
                ['key' => 'applications', 'label' => 'Applications'], ['key' => 'roles', 'label' => 'Roles applied'], ['key' => 'entities', 'label' => 'Entities'],
                ['key' => 'first_applied', 'label' => 'First applied'], ['key' => 'last_applied', 'label' => 'Last applied'],
                ['key' => 'rounds', 'label' => 'Interview rounds'], ['key' => 'selected', 'label' => 'Selected'], ['key' => 'latest_status', 'label' => 'Latest status'],
            ],
            'rows' => $rows,
        ];
    }

    /** One row per interview round, newest first. */
    private function interviewList(array $filters): array
    {
        $rows = InterviewRound::query()
            ->whereIn('application_id', $this->base($filters)->select('applications.id'))
            ->with(['application.candidate:id,name', 'application.jobPosting:id,title', 'application.department:id,name', 'application.entity:id,name'])
            ->latest('scheduled_at')->limit(self::DETAIL_LIMIT)->get()
            ->map(fn (InterviewRound $round) => [
                'name' => $round->application?->candidate?->name ?? '—',
                'role' => $round->application?->display_role,
                'entity' => $round->application?->entity?->name ?? 'General',
                'round' => $round->round_number.'. '.$round->round_name,
                'scheduled' => $this->date($round->scheduled_at, 'd-m-Y H:i'),
                'mode' => $round->mode?->label(),
                'interviewer' => $round->interviewer_name,
                'status' => $round->status?->label(),
            ])->all();

        return [
            'columns' => [
                ['key' => 'name', 'label' => 'Candidate'], ['key' => 'role', 'label' => 'Role'], ['key' => 'entity', 'label' => 'Entity'],
                ['key' => 'round', 'label' => 'Round'], ['key' => 'scheduled', 'label' => 'Scheduled'], ['key' => 'mode', 'label' => 'Mode'],
                ['key' => 'interviewer', 'label' => 'Interviewer'], ['key' => 'status', 'label' => 'Status'],
            ],
            'rows' => $rows,
        ];
    }
}
