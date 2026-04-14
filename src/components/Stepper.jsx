export default function Stepper({ steps, currentStep, onGoTo }) {
  return (
    <nav aria-label="Étapes du formulaire">
      {/* Mobile: compact label */}
      <div className="sm:hidden mb-4 text-sm text-slate-600">
        Étape {currentStep} sur {steps.length} —{' '}
        <span className="font-semibold text-blue-600">
          {steps[currentStep - 1].title}
        </span>
      </div>

      {/* Desktop: full stepper */}
      <ol className="hidden sm:flex items-center">
        {steps.map((step, index) => {
          const status =
            step.id < currentStep
              ? 'done'
              : step.id === currentStep
              ? 'current'
              : 'upcoming'

          return (
            <li key={step.id} className="flex-1 flex items-center">
              <button
                onClick={() => step.id <= currentStep && onGoTo(step.id)}
                disabled={step.id > currentStep}
                className={`flex flex-col items-center gap-1 group disabled:cursor-not-allowed ${
                  step.id <= currentStep ? 'cursor-pointer' : 'cursor-default'
                }`}
                aria-current={status === 'current' ? 'step' : undefined}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ring-2 transition-all ${
                    status === 'done'
                      ? 'bg-blue-600 text-white ring-blue-600'
                      : status === 'current'
                      ? 'bg-white text-blue-600 ring-blue-600'
                      : 'bg-white text-slate-400 ring-slate-300'
                  }`}
                >
                  {status === 'done' ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.id
                  )}
                </span>
                <span
                  className={`hidden md:block text-xs font-medium ${
                    status === 'current'
                      ? 'text-blue-600'
                      : status === 'done'
                      ? 'text-slate-600'
                      : 'text-slate-400'
                  }`}
                >
                  {step.title}
                </span>
              </button>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 transition-colors ${
                    step.id < currentStep ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
