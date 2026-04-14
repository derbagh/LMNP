/**
 * Bottom navigation bar shared by all steps.
 */
export default function StepNav({ onPrev, onNext, isFirst, isLast, nextLabel }) {
  return (
    <div className="mt-8 flex items-center justify-between no-print">
      <button
        type="button"
        onClick={onPrev}
        disabled={isFirst}
        className="btn-secondary disabled:opacity-40"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Précédent
      </button>

      <button
        type="button"
        onClick={onNext}
        className="btn-primary"
      >
        {nextLabel ?? (isLast ? 'Terminer' : 'Suivant')}
        {!isLast && (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        )}
      </button>
    </div>
  )
}
