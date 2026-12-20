import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ConfirmDialog } from '@shared/ui/ConfirmDialog'
import { useToast } from '@shared/ui/Toast'
import { setResult } from './api'

/**
 * "Mark selected" / "Not selected" with a confirmation, shared by the Interviews board and the candidate page.
 * Call `ask(application, value)` from a button and render `dialog` once.
 */
export function useResultDecision({ candidateName } = {}) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [decision, setDecision] = useState(null)

  const mutation = useMutation({
    mutationFn: ({ application, value }) => setResult(application.public_id, value),
    onSuccess: (_data, { value }) => {
      toast.push({ tone: 'success', message: value === 'selected' ? 'Candidate marked Selected. Move them to the HRMS when ready.' : 'Candidate marked Not selected' })
      setDecision(null)
      queryClient.invalidateQueries({ queryKey: ['hr-interviews'] })
      queryClient.invalidateQueries({ queryKey: ['hr-applications'] })
      queryClient.invalidateQueries({ queryKey: ['hr-candidate'] })
    },
    onError: (error) => toast.push({ tone: 'error', message: error.message }),
  })

  const name = candidateName ?? decision?.application.candidate?.name
  const selected = decision?.value === 'selected'
  const dialog = (
    <ConfirmDialog
      open={Boolean(decision)}
      onClose={() => setDecision(null)}
      onConfirm={() => mutation.mutate(decision)}
      loading={mutation.isPending}
      tone={selected ? 'primary' : 'danger'}
      title={selected ? 'Mark as Selected?' : 'Mark as Not selected?'}
      message={selected
        ? `${name} passed every round. Nothing else happens in the portal; move them to the HRMS manually.`
        : `${name} will not be able to apply for this same role for 6 months. No email is sent.`}
      confirmLabel={selected ? 'Mark selected' : 'Mark not selected'}
    />
  )

  return { ask: (application, value) => setDecision({ application, value }), dialog }
}
