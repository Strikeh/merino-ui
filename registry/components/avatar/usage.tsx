import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "./avatar";

export function Members({ photo }: { photo: string }) {
  return (
    <div className="flex items-center gap-4">
      <Avatar status="success" statusLabel="Online">
        <AvatarImage src={photo} alt="Mara Jensen" />
        <AvatarFallback>MJ</AvatarFallback>
      </Avatar>
      <AvatarGroup label="Project members" max={2}>
        <Avatar>
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>CD</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>EF</AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  );
}
