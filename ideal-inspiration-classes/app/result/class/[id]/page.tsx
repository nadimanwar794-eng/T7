import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import clsx from 'clsx';

export const dynamic = 'force-dynamic';

export default async function ClassResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const classData = await prisma.class.findUnique({
    where: { id },
    include: {
      session: true,
      subjects: true,
      students: {
        include: { marks: true },
        orderBy: { rollNo: 'asc' },
      },
    },
  });

  if (!classData) return <div className="p-8">Class not found</div>;

  const totalFullMarks = classData.subjects.reduce((sum, sub) => sum + sub.fullMarks, 0);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const calculateResult = (student: any) => {
    let totalObtained = 0;
    classData.subjects.forEach(sub => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mark = student.marks.find((m: any) => m.subjectId === sub.id);
      if (mark) totalObtained += mark.obtained;
    });
    const percentage = totalFullMarks > 0 ? (totalObtained / totalFullMarks) * 100 : 0;
    return { totalObtained, percentage };
  };

  const getColorClass = (percentage: number) => {
    if (percentage >= 60) return 'bg-green-100 text-green-900 border-green-200';
    if (percentage >= 45) return 'bg-yellow-100 text-yellow-900 border-yellow-200';
    if (percentage >= 30) return 'bg-orange-100 text-orange-900 border-orange-200';
    return 'bg-red-100 text-red-900 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
       <div className="max-w-5xl mx-auto">
         <div className="mb-6 flex justify-between items-center">
           <h1 className="text-2xl font-bold uppercase text-blue-900">
             {classData.name} ({classData.session.name}) - Results
           </h1>
           <Link href="/" className="text-blue-600 hover:underline">Back to Home</Link>
         </div>

         {classData.students.length === 0 ? (
           <p>No students found.</p>
         ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {classData.students.map((student) => {
               const { totalObtained, percentage } = calculateResult(student);
               const colorClass = getColorClass(percentage);
               
               return (
                 <Link key={student.id} href={`/result/student/${student.id}`}>
                   <div className={clsx("p-4 rounded-lg shadow border transition transform hover:-translate-y-1", colorClass)}>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm opacity-70">Roll: {student.rollNo}</p>
                          <h3 className="font-bold text-lg">{student.name}</h3>
                        </div>
                        <div className="text-right">
                          <span className="block text-2xl font-bold">{percentage.toFixed(1)}%</span>
                          <span className="text-xs font-semibold uppercase">
                             {percentage >= 60 ? '1st Div' : percentage >= 45 ? '2nd Div' : percentage >= 30 ? '3rd Div' : 'Fail'}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 pt-2 border-t border-black/10 flex justify-between text-sm">
                         <span>Total: {totalObtained} / {totalFullMarks}</span>
                         <span className="underline">View Marksheet</span>
                      </div>
                   </div>
                 </Link>
               );
             })}
           </div>
         )}
         
         <div className="mt-12 text-center text-xs text-gray-500">
            Developed by NADIM ANWAR
         </div>
       </div>
    </div>
  );
}
