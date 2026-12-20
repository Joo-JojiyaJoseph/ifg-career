export function isInternship(job) {
  return /intern/i.test(`${job.level?.value ?? ''} ${job.level?.label ?? ''}`) || /\bintern(ship)?\b/i.test(job.title ?? '')
}
