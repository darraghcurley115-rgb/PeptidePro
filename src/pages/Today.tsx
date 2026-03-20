import { Link } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import { todayStr, formatDate } from '@/lib/utils'
import ProgressRing from '@/components/ProgressRing'
import DoseRow from '@/components/DoseRow'
import MoodCheck from '@/components/MoodCheck'
import TomorrowPreview from '@/components/TomorrowPreview'

const TIME_ORDER = ['Morning', 'Afternoon', 'Evening', 'Bedtime']

export default function TodayPage() {
  const activeCycle = useStore(s => s.getActiveCycle())
  const getDosesForDate = useStore(s => s.getDosesForDate)
  const getCompletedForDate = useStore(s => s.getCompletedForDate)
  const toggleDose = useStore(s => s.toggleDose)
  const calculateStreak = useStore(s => s.calculateStreak)

  const today = todayStr()
  const doses = getDosesForDate(today)
  const completed = getCompletedForDate(today)
  const streak = calculateStreak()

  const completedCount = doses.filter(d => completed.includes(d.id)).length
  const totalCount = doses.length
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const sortedDoses = [...doses].sort(
    (a, b) => TIME_ORDER.indexOf(a.time) - TIME_ORDER.indexOf(b.time)
  )

  return (
    <div className="flex flex-col min-h-full">
      <header
        className="sticky top-0 z-10 px-4 py-3 flex items-center justify-between"
        style={{ background: 'rgba(8,11,16,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--s2)' }}
      >
        <span className="text-lg font-black tracking-tight text-gradient">PeptidePro</span>
        {streak > 0 && (
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{ background: 'rgba(245,165,36,0.15)', border: '1px solid rgba(245,165,36,0.3)' }}
          >
            <span className="text-base leading-none">🔥</span>
            <span className="text-xs font-bold" style={{ color: 'var(--a)' }}>
              {streak} day{streak !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </header>

      <div className="flex-1 px-4 py-5 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>
            {formatDate(today)}
          </p>
          {activeCycle && (
            <p className="text-sm mt-0.5" style={{ color: 'var(--acc)' }}>{activeCycle.name}</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-2 py-2">
          <ProgressRing
            pct={pct}
            size={160}
            stroke={13}
            color={pct === 100 ? 'var(--g)' : 'var(--acc)'}
            label={
              <div className="flex flex-col items-center">
                <span className="text-3xl font-black" style={{ color: pct === 100 ? 'var(--g)' : 'var(--t1)' }}>
                  {totalCount > 0 ? `${completedCount}/${totalCount}` : '—'}
                </span>
                <span className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>
                  {totalCount > 0 ? 'doses done' : 'no doses'}
                </span>
              </div>
            }
          />
          {pct === 100 && totalCount > 0 && (
            <p className="text-sm font-semibold" style={{ color: 'var(--g)' }}>All done! 🎉</p>
          )}
        </div>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--t3)' }}>
            How are you feeling?
          </h3>
          <MoodCheck />
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>
              Today's Doses
            </h3>
            {totalCount > 0 && (
              <span className="text-xs font-medium" style={{ color: 'var(--t3)' }}>
                {completedCount}/{totalCount}
              </span>
            )}
          </div>

          {!activeCycle ? (
            <div className="rounded-2xl p-6 text-center space-y-3" style={{ background: 'var(--s1)', border: '1px dashed var(--s2)' }}>
              <span className="text-4xl block">💉</span>
              <p className="text-sm font-medium" style={{ color: 'var(--t3)' }}>No active cycle yet</p>
              <p className="text-xs" style={{ color: 'var(--t3)' }}>Create a cycle and add your peptide schedule</p>
              <Link to="/cycle" className="inline-block mt-2 px-5 py-2.5 rounded-xl text-sm font-bold" style={{ background: 'var(--acc)', color: '#080B10' }}>
                Create Cycle →
              </Link>
            </div>
          ) : doses.length === 0 ? (
            <div className="rounded-2xl p-5 text-center" style={{ background: 'var(--s1)', border: '1px dashed var(--s2)' }}>
              <p className="text-sm" style={{ color: 'var(--t3)' }}>No doses scheduled for today</p>
              <Link to="/cycle" className="text-xs mt-1 block" style={{ color: 'var(--acc)' }}>
                Edit cycle schedule →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedDoses.map(dose => (
                <DoseRow
                  key={dose.id}
                  dose={dose}
                  completed={completed.includes(dose.id)}
                  onToggle={() => toggleDose(today, dose, activeCycle.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--t3)' }}>
            Coming Up
          </h3>
          <TomorrowPreview />
        </section>
      </div>
    </div>
  )
}
