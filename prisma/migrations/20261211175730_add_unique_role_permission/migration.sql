/*
  Warnings:

  - A unique constraint covering the columns `[role_id,permission_name]` on the table `authorization_policies` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "authorization_policies_role_id_permission_name_key" ON "authorization_policies"("role_id", "permission_name");
