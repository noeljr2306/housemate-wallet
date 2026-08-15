import { MemberAvatar } from "./member-avatar";

type Member = {
  id: string;
  role: string;
  user: { id: string; name: string; email: string };
};

export function MemberList({ members }: { members: Member[] }) {
  return (
    <ul className="divide-y divide-border">
      {members.map((member) => (
        <li key={member.id} className="flex items-center gap-3 py-3">
          <MemberAvatar name={member.user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{member.user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{member.user.email}</p>
          </div>
          {member.role === "OWNER" && (
            <span className="text-xs font-medium text-muted-foreground">Owner</span>
          )}
        </li>
      ))}
    </ul>
  );
}
