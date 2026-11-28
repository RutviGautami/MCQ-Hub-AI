import React from 'react';
import { History, BookOpen, Trash2, ArrowRight, Calendar, Award } from 'lucide-react';

export default function SavedHistory({ savedTests = [], onLoadTest, onDeleteTest }) {
  if (!savedTests || savedTests.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-4 max-w-xl mx-auto">
        <History className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">No Saved Exam Sets</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Completed tests and generated MCQ sets will automatically appear here for future study.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" /> Saved MCQ Collections ({savedTests.length})
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Access previous mock test results and revise generated questions anytime
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {savedTests.map((item, idx) => (
          <div
            key={idx}
            className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {item.date || 'Recent'}
                </span>
                {item.percentage !== undefined && (
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                    item.percentage >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    Score: {item.percentage}% ({item.score}/{item.total})
                  </span>
                )}
              </div>

              <h3 className="font-extrabold text-slate-900 text-base line-clamp-2">
                {item.title}
              </h3>

              <p className="text-xs text-slate-500 font-medium">
                {item.questions?.length || 0} University MCQs generated
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => onDeleteTest(idx)}
                className="text-rose-500 hover:text-rose-700 text-xs font-bold flex items-center gap-1 p-1 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>

              <button
                onClick={() => onLoadTest(item)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5"
              >
                Load Test <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
