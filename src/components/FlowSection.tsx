import type { CSSProperties } from 'react'
import { BellRing, Bot, CalendarCheck, Database, Zap } from 'lucide-react'
import { CheckIcon } from './icons'
import { Label, SplitText } from './ui'
import { FLOW_STATIONS } from '../data/visuals'

/**
 * "Follow one enquiry": one lead, played out live. A website chat runs on the left of the scene,
 * the CRM card fills in as the lead is qualified, and the call drops into the calendar.
 * The scroll drives it (src/lib/scroll-motion.ts, setupFlow). The markup is the finished state,
 * so without motion everything is simply shown as done.
 * The scene is decorative for screen readers: the step list carries the same story as text.
 */
export function FlowSection() {
  return (
    <section className="block flow" id="flow" aria-labelledby="flow-title">
      <div className="container flow-pin">
        <div className="section-head flow-head">
          <Label>Follow one enquiry</Label>
          <SplitText id="flow-title" text="From first message to *booked call.*" />
          <p className="flow-lede" data-anim="up">No one on your team touched this lead until it was already on the calendar.</p>
        </div>

        <div className="flow-stage">
          <ol className="flow-steps">
            {FLOW_STATIONS.map(({ icon: Icon, title, meta }, i) => (
              <li key={title} className="fstep cur" style={{ '--i': i } as CSSProperties}>
                <span className="fstep-bar" aria-hidden="true"><span /></span>
                <span className="fstep-ic" aria-hidden="true"><Icon strokeWidth={1.75} /></span>
                <span className="fstep-text"><b>{title}</b><span>{meta}</span></span>
              </li>
            ))}
          </ol>

          <div className="flow-scene" aria-hidden="true">
            <div className="fs-card fs-chat">
              <div className="fs-chat-head">
                <span className="fs-avatar"><Bot strokeWidth={1.75} /></span>
                <span className="fs-who"><b>Website assistant</b><small><i className="fs-live" />Online now</small></span>
                <span className="fs-clock">11:42 pm</span>
              </div>
              <div className="fs-log">
                <div className="fs-row in"><p className="fs-msg">Hi, do you run team training sessions? We’d love to get something booked soon.</p></div>
                <div className="fs-row out fs-typing-row"><p className="fs-msg fs-typing"><i /><i /><i /></p></div>
                <div className="fs-row out">
                  <p className="fs-msg">We do! How many people are on your team, and when are you hoping to start?</p>
                  <small className="fs-meta"><Zap strokeWidth={2} />Replied in 4s</small>
                </div>
                <div className="fs-row in"><p className="fs-msg">About 25 of us. Ideally this week.</p></div>
                <div className="fs-row out">
                  <p className="fs-msg">Great fit. Pick a time for a quick call with the team:
                    <span className="fs-slots"><span className="fs-slot pick">Thu 3:00 pm</span><span className="fs-slot">Fri 11:00 am</span></span>
                  </p>
                </div>
                <div className="fs-row out"><p className="fs-msg fs-done"><CheckIcon />Booked for Thursday, 3:00 pm. The invite is in your inbox.</p></div>
              </div>
            </div>

            <div className="fs-side">
              <div className="fs-card fs-cal">
                <div className="fs-card-head"><CalendarCheck strokeWidth={1.75} /><b>Thursday</b><small>Sales calendar</small></div>
                <div className="fs-grid">
                  {['2:30', '3:00', '3:30', '4:00'].map((t) => <span key={t} className="fs-hour"><small>{t}</small></span>)}
                  <span className="fs-busy">Team stand-up</span>
                  <span className="fs-event"><b>Discovery call</b><small><CheckIcon />Invite sent</small></span>
                  <i className="fs-ring" />
                </div>
              </div>

              <div className="fs-card fs-crm">
                <div className="fs-card-head">
                  <Database strokeWidth={1.75} /><b>New lead</b>
                  <span className="fs-status"><span className="st st1">New</span><span className="st st2">Qualified</span><span className="st st3">Call booked</span></span>
                </div>
                <dl className="fs-fields">
                  <div className="fs-field"><dt>Team size</dt><dd><span className="fs-skel" /><span className="fs-val">25 people</span></dd></div>
                  <div className="fs-field"><dt>Start</dt><dd><span className="fs-skel" /><span className="fs-val">This week</span></dd></div>
                  <div className="fs-field"><dt>Intent</dt><dd><span className="fs-meter"><span /></span></dd></div>
                  <div className="fs-field"><dt>Owner</dt><dd><span className="fs-skel" /><span className="fs-val"><i className="fs-owner">MK</i>Assigned</span></dd></div>
                </dl>
              </div>

              <div className="fs-toast"><span className="fs-toast-ic"><BellRing strokeWidth={1.75} /></span><span><b>Team notified</b><small>New call booked, Thu 3:00 pm</small></span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
