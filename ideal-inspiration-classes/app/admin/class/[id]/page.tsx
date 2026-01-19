'use client';
import { useCallback, useEffect, useState, use } from 'react';
import { Plus, Trash2, X, Edit2 } from 'lucide-react';

interface Mark {
  id: string;
  subjectId: string;
  obtained: number;
}

interface Student {
  id: string;
  name: string;
  rollNo: string | null;
  marks: Mark[];
}

interface Subject {
  id: string;
  name: string;
  fullMarks: number;
}

interface ClassData {
  id: string;
  name: string;
  subjects: Subject[];
  students: Student[];
}

export default function ClassManagerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [classData, setClassData] = useState<ClassData | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [newStudent, setNewStudent] = useState({ name: '', rollNo: '' });
  const [newSubject, setNewSubject] = useState({ name: '', fullMarks: '' });
  const [showSubjectForm, setShowSubjectForm] = useState(false);

  const fetchData = useCallback(async () => {
    const res = await fetch(`/api/classes/${id}`);
    const data = await res.json();
    setClassData(data);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line 
    fetchData();
  }, [fetchData]);

  const addSubject = async () => {
    if (!newSubject.name || !newSubject.fullMarks) return;
    await fetch('/api/subjects', {
      method: 'POST',
      body: JSON.stringify({ ...newSubject, classId: id }),
      headers: { 'Content-Type': 'application/json' },
    });
    setNewSubject({ name: '', fullMarks: '' });
    setShowSubjectForm(false);
    fetchData();
  };

  const deleteSubject = async (subjectId: string) => {
    if (!confirm('Delete subject? All marks for this subject will be lost.')) return;
    await fetch(`/api/subjects/${subjectId}`, { method: 'DELETE' });
    fetchData();
  };

  const editSubject = async (subject: Subject) => {
    const newName = prompt('Enter new subject name:', subject.name);
    if (newName === null) return;
    const newFullMarks = prompt('Enter new full marks:', subject.fullMarks.toString());
    if (newFullMarks === null) return;
    
    await fetch(`/api/subjects/${subject.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: newName || subject.name, fullMarks: newFullMarks || subject.fullMarks }),
      headers: { 'Content-Type': 'application/json' },
    });
    fetchData();
  };

  const addStudent = async () => {
    if (!newStudent.name) return;
    await fetch('/api/students', {
      method: 'POST',
      body: JSON.stringify({ ...newStudent, classId: id }),
      headers: { 'Content-Type': 'application/json' },
    });
    setNewStudent({ name: '', rollNo: '' });
    fetchData();
  };

  const deleteStudent = async (studentId: string) => {
    if (!confirm('Delete student?')) return;
    await fetch(`/api/students/${studentId}`, { method: 'DELETE' });
    fetchData();
  };

  const editStudent = async (student: Student) => {
    const newName = prompt('Enter new student name:', student.name);
    if (newName === null) return;
    const newRoll = prompt('Enter new roll no:', student.rollNo || '');
    if (newRoll === null) return;

    await fetch(`/api/students/${student.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: newName || student.name, rollNo: newRoll || student.rollNo }),
      headers: { 'Content-Type': 'application/json' },
    });
    fetchData();
  };

  const updateMark = async (studentId: string, subjectId: string, val: string) => {
    if (val === '') return; // Handle empty?
    const obtained = parseFloat(val);
    if (isNaN(obtained)) return;

    await fetch('/api/marks', {
      method: 'POST',
      body: JSON.stringify({ studentId, subjectId, obtained }),
      headers: { 'Content-Type': 'application/json' },
    });
    // Optimistic update or refresh?
    // Refreshing ensures consistency but might be slow. 
    // Let's do a silent background refresh or just rely on the input value sticking.
    // For proper UI, we should update local state.
    
    setClassData((prev) => {
      if (!prev) return null;
      const updatedStudents = prev.students.map(s => {
        if (s.id !== studentId) return s;
        const existingMarkIndex = s.marks.findIndex(m => m.subjectId === subjectId);
        const newMarks = [...s.marks];
        if (existingMarkIndex >= 0) {
          newMarks[existingMarkIndex] = { ...newMarks[existingMarkIndex], obtained };
        } else {
          newMarks.push({ id: 'temp', subjectId, obtained });
        }
        return { ...s, marks: newMarks };
      });
      return { ...prev, students: updatedStudents };
    });
  };

  if (loading || !classData) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-blue-900">{classData.name} - Manage Results</h2>
        <div className="flex gap-2">
           <button 
             onClick={() => setShowSubjectForm(!showSubjectForm)}
             className="bg-purple-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-purple-700"
           >
             <Plus size={18} /> Add Subject
           </button>
        </div>
      </div>

      {showSubjectForm && (
        <div className="bg-purple-50 p-4 rounded mb-6 border border-purple-200 flex gap-4 items-end">
          <div>
            <label className="block text-sm font-semibold mb-1">Subject Name</label>
            <input 
              value={newSubject.name}
              onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
              className="border p-2 rounded"
              placeholder="e.g. Mathematics"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Full Marks</label>
            <input 
              type="number"
              value={newSubject.fullMarks}
              onChange={(e) => setNewSubject({...newSubject, fullMarks: e.target.value})}
              className="border p-2 rounded w-32"
              placeholder="100"
            />
          </div>
          <button onClick={addSubject} className="bg-purple-600 text-white px-4 py-2 rounded mb-0.5">Save</button>
          <button onClick={() => setShowSubjectForm(false)} className="text-gray-500 mb-2"><X size={20}/></button>
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="w-full min-w-max">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-3 text-left w-16">Roll</th>
              <th className="p-3 text-left w-48">Name</th>
              {classData.subjects.map(sub => (
                <th key={sub.id} className="p-3 text-center min-w-[120px]">
                  <div className="flex flex-col items-center">
                    <span>{sub.name}</span>
                    <span className="text-xs text-gray-500">({sub.fullMarks})</span>
                    <div className="flex gap-1 mt-1">
                      <button onClick={() => editSubject(sub)} className="text-blue-300 hover:text-blue-500">
                        <Edit2 size={12} />
                      </button>
                      <button onClick={() => deleteSubject(sub.id)} className="text-red-300 hover:text-red-500">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </th>
              ))}
              <th className="p-3 w-16">Actions</th>
            </tr>
          </thead>
          <tbody>
            {classData.students.map((student) => (
              <tr key={student.id} className="border-b hover:bg-gray-50">
                <td className="p-3">{student.rollNo}</td>
                <td className="p-3 font-medium">{student.name}</td>
                {classData.subjects.map((sub) => {
                  const mark = student.marks.find(m => m.subjectId === sub.id);
                  return (
                    <td key={sub.id} className="p-3 text-center">
                      <input
                        type="number"
                        defaultValue={mark?.obtained}
                        onBlur={(e) => updateMark(student.id, sub.id, e.target.value)}
                        className="w-20 text-center border rounded p-1 focus:border-blue-500 outline-none"
                      />
                    </td>
                  );
                })}
                <td className="p-3 text-center flex gap-2 justify-center">
                  <button onClick={() => editStudent(student)} className="text-blue-500 hover:text-blue-700">
                     <Edit2 size={18} />
                  </button>
                  <button onClick={() => deleteStudent(student.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            
            {/* Add Student Row */}
            <tr className="bg-blue-50">
              <td className="p-3">
                <input
                  value={newStudent.rollNo}
                  onChange={(e) => setNewStudent({...newStudent, rollNo: e.target.value})}
                  placeholder="Roll"
                  className="w-full border p-1 rounded"
                />
              </td>
              <td className="p-3">
                <input
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                  placeholder="Student Name"
                  className="w-full border p-1 rounded"
                />
              </td>
              <td colSpan={classData.subjects.length} className="text-center text-gray-400 text-sm">
                Add student to enter marks
              </td>
              <td className="p-3 text-center">
                <button onClick={addStudent} className="bg-blue-600 text-white p-1 rounded hover:bg-blue-700">
                  <Plus size={20} />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
