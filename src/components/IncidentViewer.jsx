import React, { useState } from 'react';
import { Dialog, DialogContent } from './ui/dialog';
import { X, Target, Globe, TriangleAlert, Biohazard, User, BookOpen } from 'lucide-react';

const TABS = [
  'Additional Information',
  'Assignments',
  'Activities',
  'Call Backs',
  'Comments/Notes',
  'Edit Log',
  'Times',
  'Transport Info',
  'User Data',
  'Attachments',
];

const SIDE_BTNS = [
  'Initial Assign/\nRecommend',
  'Add\nResource',
  'zSend\nCADtoCAD',
  'ProQA -\nSummary',
  'Protocol\nSummary',
  'Snapshot',
  'Show All',
  'Cancel Call',
];

const priorityBg = {
  RED: 'bg-red-400',
  ORANGE: 'bg-orange-300',
  YELLOW: 'bg-yellow-300',
  GREEN: 'bg-green-300',
  PURPLE: 'bg-purple-300',
};

// Small labeled input like classic Windows form
const Field = ({ label, value = '', width = 'flex-1', readOnly = true, className = '' }) => (
  <div className={`flex items-center gap-1 ${width} ${className}`}>
    <label className="text-[10.5px] text-slate-700 whitespace-nowrap">{label}</label>
    <input
      value={value}
      readOnly={readOnly}
      className="flex-1 h-5 border border-slate-500 bg-white px-1 text-[10.5px] font-mono text-slate-900 outline-none min-w-0"
    />
  </div>
);

export default function IncidentViewer({ open, onClose, incident, comments = [], onAddComment }) {
  const [activeTab, setActiveTab] = useState('Comments/Notes');
  const [newComment, setNewComment] = useState('');

  if (!incident) return null;

  const addComment = () => {
    if (!newComment.trim()) return;
    onAddComment?.(newComment.trim());
    setNewComment('');
  };

  const priBg = priorityBg[incident.priority] || 'bg-green-300';

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose?.()}>
      <DialogContent
        className="max-w-[1180px] w-[95vw] p-0 gap-0 bg-slate-200 border border-slate-500 shadow-2xl"
        onDoubleClick={(e) => e.stopPropagation()}
      >
        {/* Title bar */}
        <div className="flex items-center justify-between bg-gradient-to-b from-slate-300 to-slate-400 border-b border-slate-500 px-2 py-0.5 text-[11px]">
          <span className="font-semibold text-slate-800">
            Incident Viewer &mdash; Incident ID [{incident.id}]
          </span>
          <button onClick={onClose} className="p-0.5 hover:bg-red-500 hover:text-white rounded">
            <X size={12} />
          </button>
        </div>

        {/* Body */}
        <div className="flex bg-slate-200">
          {/* Main form area */}
          <div className="flex-1 p-2 space-y-1 text-[10.5px] font-mono">
            {/* Row 1 */}
            <div className="flex gap-2">
              <Field label="Upper Tier Municipality" value="OTTAWA-CARLETON" />
              <Field label="Called From" value={incident.calledFrom || '(613) 555-0100'} />
            </div>
            <div className="flex gap-2">
              <Field label="City/Municipality" value={incident.cityMun || 'OTTAWA'} />
              <div className="flex items-center gap-1 w-20">
                <label className="text-[10.5px]">Prov</label>
                <select className="h-5 border border-slate-500 bg-white text-[10.5px] font-mono px-0.5">
                  <option>ON</option>
                </select>
              </div>
              <Field label="ANI/ALI Info" value={incident.aniali || ''} />
            </div>

            {/* Row 2 - Address + Apt + Access + Sector */}
            <div className="flex gap-2 items-center">
              <Field label="Address/Intersection" value={incident.puAddress || ''} />
              <Target size={14} className="text-slate-700" />
              <Globe size={14} className="text-blue-600" />
              <button className="h-5 px-1 border border-slate-500 bg-slate-300 text-[10px] hover:bg-slate-400">
                Updated Address Available
              </button>
              <button className="h-5 px-1 border border-slate-500 bg-slate-300 text-[10px] hover:bg-slate-400">
                ANI/ALI Viewer
              </button>
            </div>
            <div className="flex gap-2">
              <Field label="Apt/Bldg/Floor" value="--" width="w-56" />
              <Field label="Access Code" value={incident.accessCode || ''} width="w-40" />
              <div className="flex items-center gap-1 flex-1">
                <label>Sector</label>
                <select className="h-5 border border-slate-500 bg-white text-[10.5px] font-mono px-0.5 flex-1">
                  <option>{incident.sector || 'OTB'} Ottawa</option>
                </select>
              </div>
              <Field label="Cross Streets" value={incident.crossStreets || ''} />
            </div>

            <div className="flex gap-2">
              <Field label="Premise / Location" value={incident.premise || ''} />
              <Field label="UTM (System)" value="18T 429356 5016205" width="w-64" />
            </div>
            <div className="flex gap-2">
              <Field label="Major Intersection" value={incident.majorInter || ''} />
              <Field label="UTM (User Defined)" value="" width="w-64" />
            </div>

            {/* Row 3 - Caller + Ext + ProQA */}
            <div className="flex gap-2 items-center">
              <Field label="Caller Phone #" value={incident.callerPhone || ''} width="w-64" />
              <Field label="Ext" value="" width="w-28" />
              <button className="h-6 px-3 border border-slate-500 bg-slate-300 text-[11px] font-bold hover:bg-slate-400 ml-auto">
                Pro<u>Q</u>A
              </button>
              <Field label="Response Area" value={incident.responseArea || 'OFD OPD OAMB LDCS_W'} className="flex-1" />
            </div>
            <div className="flex gap-2 items-center">
              <Field label="Address2 / Phone2" value="" />
              <Field label="Response Plan" value={incident.responsePlan || ''} className="flex-1" />
            </div>

            {/* Row 4 - Caller Type + hazard icons + Protocol + Problem + Priority + AAN */}
            <div className="flex gap-2 items-center">
              <div className="flex items-center gap-1 w-64">
                <label>Caller Type</label>
                <select className="h-5 border border-slate-500 bg-white text-[10.5px] font-mono px-0.5 flex-1">
                  <option>3rd Party</option>
                  <option>1st Party</option>
                  <option>2nd Party</option>
                  <option>4th Party</option>
                </select>
              </div>
              <div className="flex gap-1">
                <button className="p-1 border border-slate-500 bg-slate-100 hover:bg-yellow-100" title="Warning"><TriangleAlert size={12} className="text-yellow-700" /></button>
                <button className="p-1 border border-slate-500 bg-slate-100 hover:bg-green-100" title="Biohazard"><Biohazard size={12} className="text-green-700" /></button>
                <button className="p-1 border border-slate-500 bg-slate-100 hover:bg-blue-100" title="Caller"><User size={12} className="text-blue-700" /></button>
                <button className="p-1 border border-slate-500 bg-slate-100 hover:bg-orange-100" title="Notes"><BookOpen size={12} className="text-orange-700" /></button>
              </div>
              <button className="h-6 px-3 border border-slate-500 bg-slate-300 text-[11px] hover:bg-slate-400">
                <u>P</u>rotocol
              </button>
            </div>
            <div className="flex gap-2 items-center">
              <div className="flex items-center gap-1 flex-1">
                <label>Problem</label>
                <input
                  readOnly
                  value={incident.problemNature || ''}
                  className="flex-1 h-5 border border-slate-500 bg-white px-1 text-[10.5px] font-mono"
                />
              </div>
              {incident.description && (
                <div className="flex items-center gap-1 flex-1">
                  <label>Description</label>
                  <input
                    readOnly
                    value={incident.description}
                    className="flex-1 h-5 border border-slate-500 bg-white px-1 text-[10.5px] font-mono"
                  />
                </div>
              )}
              <div className="flex items-center gap-1 w-56">
                <label className="font-semibold">Priority</label>
                <input
                  readOnly
                  value={incident.priority || ''}
                  className={`flex-1 h-5 border border-slate-500 px-1 text-[10.5px] font-bold font-mono ${priBg}`}
                />
              </div>
              <div className="flex items-center gap-1">
                <div className="text-[9px] leading-tight text-center border border-slate-500 bg-slate-100 px-1 py-0.5">
                  [50Y<br />+SOP]
                </div>
              </div>
              <Field label="AAN Status" value="" className="flex-1" />
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-500 pt-1">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-2 py-0.5 text-[10.5px] border border-slate-500 border-b-0 -mb-px ${
                    activeTab === t
                      ? 'bg-slate-200 font-semibold'
                      : 'bg-slate-300 hover:bg-slate-250 text-slate-700'
                  }`}
                >
                  <u>{t.charAt(0)}</u>{t.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="bg-white border border-slate-500 border-t-0 min-h-[260px]">
              {activeTab === 'Comments/Notes' && (
                <div className="flex flex-col h-full">
                  <table className="w-full text-[10.5px] font-mono border-collapse">
                    <thead>
                      <tr className="bg-slate-200 border-b border-slate-400">
                        <th className="text-left px-2 py-0.5 w-24 border-r border-slate-400">Date</th>
                        <th className="text-left px-2 py-0.5 w-20 border-r border-slate-400">Time</th>
                        <th className="text-left px-2 py-0.5 w-20 border-r border-slate-400">Initials</th>
                        <th className="text-left px-2 py-0.5">Comments/Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comments.length === 0 ? (
                        <tr><td colSpan={4} className="px-2 py-2 text-slate-400 italic">No comments yet</td></tr>
                      ) : comments.map((r, idx) => (
                        <tr key={idx} className={idx === 0 ? 'bg-yellow-100' : 'hover:bg-slate-50'}>
                          <td className="px-2 py-0.5 border-r border-slate-200">{r.date}</td>
                          <td className="px-2 py-0.5 border-r border-slate-200">{r.time}</td>
                          <td className="px-2 py-0.5 border-r border-slate-200">{r.initials}</td>
                          <td className="px-2 py-0.5">{r.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-auto border-t border-slate-400 bg-yellow-50 p-1 flex gap-1">
                    <input
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addComment()}
                      placeholder="Type a comment and press Enter or Add..."
                      className="flex-1 h-6 border border-slate-500 bg-white px-1 text-[10.5px] font-mono"
                    />
                    <button onClick={addComment} className="h-6 px-3 border border-slate-500 bg-slate-300 text-[11px] hover:bg-slate-400"><u>A</u>dd</button>
                    <button className="h-6 px-3 border border-slate-500 bg-slate-300 text-[11px] hover:bg-slate-400"><u>C</u>ancel</button>
                    <button className="h-6 px-3 border border-slate-500 bg-slate-300 text-[11px] hover:bg-slate-400"><u>N</u>otify</button>
                    <button className="h-6 px-3 border border-slate-500 bg-slate-300 text-[11px] hover:bg-slate-400"><u>S</u>ave</button>
                  </div>
                </div>
              )}

              {activeTab === 'Assignments' && (
                <div className="p-2 text-[10.5px] font-mono">
                  <div className="font-semibold mb-1">Units Assigned:</div>
                  <div className="bg-slate-50 border border-slate-300 p-1">{incident.unitsAssigned || 'None'}</div>
                  <div className="mt-2">Primary Unit: <b>{incident.prim || '-'}</b></div>
                  <div>Sector: <b>{incident.sector || '-'}</b></div>
                </div>
              )}

              {activeTab === 'Times' && (
                <div className="p-2 text-[10.5px] font-mono space-y-1">
                  <div>Call received: <b>{incident.timeReceived || '-'}</b></div>
                  <div>Dispatched: <b>{incident.timeDispatched || '-'}</b></div>
                  <div>Elapsed since last update: <b>{incident.elapsed || '00:00:00'}</b></div>
                </div>
              )}

              {activeTab !== 'Comments/Notes' && activeTab !== 'Assignments' && activeTab !== 'Times' && (
                <div className="p-3 text-[10.5px] font-mono text-slate-500 italic">
                  {activeTab} - no data
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar buttons */}
          <div className="w-32 border-l border-slate-500 bg-slate-200 flex flex-col gap-1 p-1">
            <button className="border border-slate-500 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold py-2 px-1 leading-tight">
              SAVE -<br/>E<u>X</u>IT
            </button>
            {SIDE_BTNS.map((s) => (
              <button
                key={s}
                className="border border-slate-500 bg-slate-300 hover:bg-slate-400 text-[10.5px] py-1.5 px-1 leading-tight whitespace-pre-line text-left"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
