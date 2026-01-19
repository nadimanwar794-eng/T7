import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import PrintButton from '@/app/components/PrintButton';

export const dynamic = 'force-dynamic';

export default async function StudentResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      class: {
        include: {
          session: true,
          subjects: { orderBy: { name: 'asc' } },
        },
      },
      marks: true,
    },
  });

  const settings = await prisma.globalSettings.findFirst();

  if (!student) return <div className="p-8">Student not found</div>;

  const { class: cls, marks } = student;
  const subjects = cls.subjects;

  const resultRows = subjects.map(sub => {
    const markEntry = marks.find(m => m.subjectId === sub.id);
    const obtained = markEntry ? markEntry.obtained : 0; 
    return {
      subject: sub.name,
      fullMarks: sub.fullMarks,
      obtained,
    };
  });

  const totalFullMarks = resultRows.reduce((sum, row) => sum + row.fullMarks, 0);
  const totalObtained = resultRows.reduce((sum, row) => sum + row.obtained, 0);

  const percentage = totalFullMarks > 0 ? (totalObtained / totalFullMarks) * 100 : 0;
  
  let division = 'Fail';
  if (percentage >= 60) division = '1st Division';
  else if (percentage >= 45) division = '2nd Division';
  else if (percentage >= 30) division = '3rd Division';

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-3xl mb-4 flex justify-between print:hidden">
        <Link href={`/result/class/${cls.id}`} className="text-blue-600 underline">
          &larr; Back to Class
        </Link>
        <PrintButton />
      </div>

      <div className="bg-white w-full max-w-3xl p-8 shadow-2xl border-4 border-double border-blue-900 print:shadow-none print:w-full print:border-none print:p-0">
        
        <div className="text-center border-b-2 border-blue-900 pb-4 mb-6">
          <h1 className="text-4xl font-extrabold text-blue-900 uppercase tracking-wider">
            {settings?.appName || 'IDEAL INSPIRATION CLASSES'}
          </h1>
          <p className="text-gray-600 font-semibold mt-1">Since 2014</p>
          <div className="mt-2 text-sm text-gray-500">{settings?.directorName || 'Director Ehsan Sir'}</div>
          <div className="mt-4 bg-blue-900 text-white inline-block px-6 py-1 rounded-full text-sm font-bold uppercase print:bg-white print:text-black print:border print:border-black">
            Progress Report
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 text-sm md:text-base">
          <div>
            <span className="font-bold text-gray-600">Name:</span> <span className="font-semibold ml-2">{student.name}</span>
          </div>
          <div>
            <span className="font-bold text-gray-600">Class:</span> <span className="font-semibold ml-2">{cls.name}</span>
          </div>
          <div>
            <span className="font-bold text-gray-600">Roll No:</span> <span className="font-semibold ml-2">{student.rollNo || 'N/A'}</span>
          </div>
          <div>
            <span className="font-bold text-gray-600">Session:</span> <span className="font-semibold ml-2">{cls.session.name}</span>
          </div>
        </div>

        <table className="w-full border-collapse border border-gray-300 mb-6">
          <thead className="bg-gray-100">
            <tr>
              <th className="border border-gray-300 p-2 text-left">Subject</th>
              <th className="border border-gray-300 p-2 text-center w-24">Full Marks</th>
              <th className="border border-gray-300 p-2 text-center w-24">Obtained</th>
            </tr>
          </thead>
          <tbody>
            {resultRows.map((row, idx) => (
              <tr key={idx}>
                <td className="border border-gray-300 p-2 font-medium">{row.subject}</td>
                <td className="border border-gray-300 p-2 text-center text-gray-600">{row.fullMarks}</td>
                <td className="border border-gray-300 p-2 text-center font-bold">{row.obtained}</td>
              </tr>
            ))}
            <tr className="bg-blue-50 font-bold print:bg-white">
              <td className="border border-gray-300 p-2 text-right">Total</td>
              <td className="border border-gray-300 p-2 text-center">{totalFullMarks}</td>
              <td className="border border-gray-300 p-2 text-center text-blue-900">{totalObtained}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-between items-center mb-12 px-4">
          <div className="text-center">
            <p className="text-gray-500 text-sm">Percentage</p>
            <p className="text-2xl font-bold text-blue-900">{percentage.toFixed(2)}%</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500 text-sm">Result</p>
            <p className={`text-2xl font-bold ${division === 'Fail' ? 'text-red-600' : 'text-green-600'}`}>
              {division === 'Fail' ? 'FAIL' : 'PASS'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-500 text-sm">Division</p>
            <p className="text-2xl font-bold text-purple-700">{division}</p>
          </div>
        </div>

        <div className="flex justify-between items-end mt-16 pt-8">
          <div className="text-center">
            <div className="w-32 border-t border-gray-400"></div>
            <p className="text-xs text-gray-500 mt-1">Guardian&apos;s Signature</p>
          </div>
          <div className="text-center">
            <p className="font-handwriting text-lg font-bold mb-1 opacity-80">{settings?.directorName || 'Ehsan Sir'}</p>
            <div className="w-32 border-t border-gray-400"></div>
            <p className="text-xs text-gray-500 mt-1">Director&apos;s Signature</p>
          </div>
        </div>
        
        <div className="mt-8 pt-4 border-t text-center text-[10px] text-gray-400">
           Generated by {settings?.appName || 'Ideal Inspiration Classes'} App | Developed by NADIM ANWAR
        </div>

      </div>
    </div>
  );
}
