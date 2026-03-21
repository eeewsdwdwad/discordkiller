-- Add UserNote model to end of schema.prisma

-- Add to User model relations (after line 32):
--   userNotes     UserNote[]     @relation("UserNotes")
--   notesAbout    UserNote[]     @relation("NotesAbout")

-- Add to end of file:

model UserNote {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  targetId  String   @map("target_id")
  note      String   @db.Text
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user   User @relation("UserNotes", fields: [userId], references: [id], onDelete: Cascade)
  target User @relation("NotesAbout", fields: [targetId], references: [id], onDelete: Cascade)

  @@unique([userId, targetId])
  @@index([userId])
  @@map("user_notes")
}
