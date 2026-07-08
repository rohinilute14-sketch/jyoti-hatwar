import React, { useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths
} from "date-fns";

import { ChevronLeft, ChevronRight, Trash2, Plus, Edit2 } from "lucide-react";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [noteInput, setNoteInput] = useState("");
  const [notes, setNotes] = useState({});

  // Dummy data (API later connect karna)
  const posts = [
    {
      id: 1,
      content: "Post 1",
      scheduled_time: new Date(),
    },
  ];

  const getDateKey = (date) => format(date, "yyyy-MM-dd");

  const addNote = () => {
    if (noteInput.trim()) {
      const dateKey = getDateKey(selectedDate);
      setNotes(prev => ({
        ...prev,
        [dateKey]: [...(prev[dateKey] || []), { id: Date.now(), text: noteInput }]
      }));
      setNoteInput("");
    }
  };

  const deleteNote = (noteId) => {
    const dateKey = getDateKey(selectedDate);
    setNotes(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].filter(note => note.id !== noteId)
    }));
  };

  const currentDateNotes = notes[getDateKey(selectedDate)] || [];

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const getPosts = (date) => {
    return posts.filter((p) =>
      isSameDay(new Date(p.scheduled_time), date)
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl shadow-lg p-6 flex items-center justify-between">
            <button 
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-lg transition-all duration-200 hover:scale-110"
            >
              <ChevronLeft size={28} />
            </button>

            <h2 className="text-4xl font-bold text-white drop-shadow-lg">
              {format(currentDate, "MMMM yyyy")}
            </h2>

            <button 
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-lg transition-all duration-200 hover:scale-110"
            >
              <ChevronRight size={28} />
            </button>
          </div>
        </div>

        {/* DAYS HEADER */}
        <div className="grid grid-cols-7 gap-3 mb-4">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div 
              key={d} 
              className="text-center font-bold text-lg text-white bg-gradient-to-r from-blue-500 to-purple-500 py-3 rounded-lg shadow-md"
            >
              {d}
            </div>
          ))}
        </div>

        {/* CALENDAR GRID */}
        <div className="grid grid-cols-7 gap-3 mb-8">
          {days.map((day, i) => {
            const dayPosts = getPosts(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isToday = isSameDay(day, new Date());
            const isSelected = isSameDay(day, selectedDate);

            return (
              <div
                key={i}
                onClick={() => setSelectedDate(day)}
                className={`min-h-[120px] rounded-xl border-2 p-4 transition-all duration-300 transform hover:scale-105 hover:shadow-xl cursor-pointer relative group ${
                  isSelected
                    ? "ring-4 ring-purple-400 scale-105 shadow-xl"
                    : ""
                } ${
                  isToday
                    ? "bg-gradient-to-br from-yellow-100 to-orange-100 border-orange-400 shadow-lg"
                    : isCurrentMonth
                    ? "bg-gradient-to-br from-white to-blue-50 border-blue-200 shadow-md hover:border-blue-400"
                    : "bg-gray-50 border-gray-300 opacity-60"
                }`}
              >
                {/* ACTION BUTTONS */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const dateKey = getDateKey(day);
                      setNotes(prev => ({
                        ...prev,
                        [dateKey]: []
                      }));
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg transition-all transform hover:scale-110 shadow-md"
                    title="Delete all notes for this date"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDate(day);
                    }}
                    className="bg-blue-500 hover:bg-blue-600 text-white p-1.5 rounded-lg transition-all transform hover:scale-110 shadow-md"
                    title="Edit notes for this date"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>

                <div className={`text-lg font-bold mb-2 ${
                  isToday 
                    ? "text-orange-600 bg-orange-200 w-8 h-8 flex items-center justify-center rounded-full" 
                    : isCurrentMonth 
                    ? "text-blue-700" 
                    : "text-gray-400"
                }`}>
                  {format(day, "d")}
                </div>

                <div className="space-y-1">
                  {dayPosts.map((p) => (
                    <div
                      key={p.id}
                      className="text-xs font-semibold bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg px-2 py-1 shadow-sm hover:shadow-md transition-shadow"
                    >
                      {p.content}
                    </div>
                  ))}
                  
                  {notes[getDateKey(day)]?.map((note) => (
                    <div
                      key={note.id}
                      className="text-xs font-semibold bg-gradient-to-r from-green-400 to-teal-400 text-white rounded-lg px-2 py-1 shadow-sm hover:shadow-md transition-shadow truncate"
                      title={note.text}
                    >
                      📝 {note.text}
                    </div>
                  ))}

                  {notes[getDateKey(day)] && notes[getDateKey(day)].length > 0 && (
                    <div className="text-xs font-bold text-green-600 mt-1">
                      {notes[getDateKey(day)].length} note{notes[getDateKey(day)].length > 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* NOTES SECTION */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h3 className="text-2xl font-bold mb-4 text-gray-800">
            📝 Notes for {format(selectedDate, "MMMM d, yyyy")}
          </h3>

          {/* NOTE INPUT */}
          <div className="mb-6 flex gap-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addNote()}
              placeholder="Add a new note..."
              className="flex-1 px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
            />
            <button
              onClick={addNote}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              <Plus size={20} />
              Add
            </button>
          </div>

          {/* NOTES LIST */}
          <div className="space-y-3">
            {currentDateNotes.length > 0 ? (
              currentDateNotes.map((note) => (
                <div
                  key={note.id}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-lg p-4 flex items-start justify-between hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <p className="text-gray-700 text-base">{note.text}</p>
                  </div>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="ml-4 text-red-500 hover:text-red-700 hover:bg-red-100 p-2 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p className="text-lg">No notes yet. Add one to get started! ✍️</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}