export function SubjectList({ subjects }: { subjects: string[] }) {
  return (
    <ul className="subject-list">
      {subjects.map((subject) => (
        <li key={subject}>{subject}</li>
      ))}
    </ul>
  );
}
