import {
	WorkflowEntrypoint,
	type WorkflowEvent,
	type WorkflowStep,
} from "cloudflare:workers";

type Env = Record<string, never>;
type ApprovalPayload = Record<string, unknown>;

export class MyWorkflow extends WorkflowEntrypoint<Env> {
	async run(_event: WorkflowEvent<unknown>, step: WorkflowStep) {
		const result = await step.do("process data", async () => {
			await new Promise<void>((resolve) => setTimeout(resolve, 1000));
			return { processed: true, timestamp: Date.now() };
		});

		await step.sleep("wait 2 seconds", "2 seconds");

		const approval = await step.waitForEvent<ApprovalPayload>(
			"wait for approval",
			{
				type: "user-approval",
				timeout: "60 minutes",
			},
		);

		await step.do("final", async () => {
			console.log("Results:", { result, approval: approval.payload });
			await new Promise<void>((resolve) => setTimeout(resolve, 1000));
		});
	}
}
