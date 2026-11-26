CREATE INDEX "polls_creator_created_idx" ON "polls" USING btree ("creator_id","created_at");--> statement-breakpoint
CREATE INDEX "questions_poll_idx" ON "questions" USING btree ("poll_id");--> statement-breakpoint
CREATE INDEX "options_question_idx" ON "options" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "responses_poll_created_idx" ON "responses" USING btree ("poll_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "responses_poll_user_uq" ON "responses" USING btree ("poll_id","user_id") WHERE "responses"."user_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "responses_poll_anon_uq" ON "responses" USING btree ("poll_id","anonymous_id") WHERE "responses"."anonymous_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "response_answers_response_idx" ON "response_answers" USING btree ("response_id");