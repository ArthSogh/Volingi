-- Nonprofits can read, create, and update assignments for their own projects
CREATE POLICY "Nonprofits can manage assignments for their projects"
  ON public.assignments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = assignments.project_id
        AND projects.nonprofit_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = assignments.project_id
        AND projects.nonprofit_id = auth.uid()
    )
  );

-- Volunteers can update their own assignments (accept / cancel)
CREATE POLICY "Volunteers can update their own assignments"
  ON public.assignments FOR UPDATE
  USING (auth.uid() = volunteer_id)
  WITH CHECK (auth.uid() = volunteer_id);
