import React from 'react';
import { ChevronRight } from 'lucide-react';

const WorkflowChevron = ({ stages = [], progress, activeIndex }) => {
  const total = stages.length || 1;
  let idx = 0;
  if (typeof activeIndex === 'number') {
    idx = Math.max(0, Math.min(activeIndex, total - 1));
  } else if (typeof progress === 'number') {
    const pct = Math.max(0, Math.min(progress, 100));
    const step = 100 / total;
    idx = Math.min(total - 1, Math.floor(pct / step));
  }

  return (
    <nav aria-label="Engagement stages" className="w-full">
      <ol className="flex items-center overflow-x-auto space-x-2" role="list">
        {stages.map((s, i) => (
          <li key={`${s}-${i}`} className="flex items-center whitespace-nowrap">
            <div className="flex items-center">
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium ${i <= idx ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}
                aria-current={i === idx ? 'step' : undefined}
                aria-label={`${s} ${i <= idx ? 'completed' : 'pending'}`}
              >
                {i < idx ? '✓' : i === idx ? i + 1 : i + 1}
              </div>
            </div>

            <div className={`ml-2 text-sm ${i <= idx ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
              {s}
            </div>

            {i < stages.length - 1 && (
              <ChevronRight className="mx-3 text-gray-300" />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default WorkflowChevron;
