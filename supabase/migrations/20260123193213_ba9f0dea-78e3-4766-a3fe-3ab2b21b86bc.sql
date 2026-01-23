-- Fix check_ins RLS policy to be PERMISSIVE with explicit WITH CHECK
DROP POLICY IF EXISTS "Users can manage own check-ins" ON check_ins;

CREATE POLICY "Users can manage own check-ins" 
ON check_ins
FOR ALL 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);