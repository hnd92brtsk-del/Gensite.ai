from textwrap import dedent

from app.services.providers.base import ArtifactPayload, BaseProvider, ProviderRequest, ProviderResponse


class MockProvider(BaseProvider):
    name = "MockProvider"

    def generate(self, request: ProviderRequest, runtime_settings: object) -> ProviderResponse:
        previous_titles = ", ".join(artifact["title"] for artifact in request.prior_artifacts[:3]) or "none"
        generator = getattr(self, f"_build_{request.stage_key}", self._build_generic)
        return generator(request, previous_titles)

    def _build_research(self, request: ProviderRequest, previous_titles: str) -> ProviderResponse:
        report = dedent(
            f"""
            # Research Brief

            ## Objective
            {request.task}

            ## Reference Signals
            - References supplied: {request.references or 'No explicit references provided.'}
            - Constraints observed: {request.constraints or 'No hard constraints provided.'}
            - Prior artifacts in context: {previous_titles}

            ## Findings
            - The strongest opportunity is a local-first orchestration console that exposes pipeline state clearly to non-technical operators.
            - The interface should prioritize stage traceability, approvals, artifact browsing, and provider visibility over conversational UI patterns.
            - Data durability matters: every stage should persist inputs, outputs, artifacts, and event logs so reruns remain understandable.

            ## Anti-References
            - Avoid chat-style layouts that center a single transcript.
            - Avoid hidden automation that advances approval-gated work without explicit user action.
            - Avoid mock responses that are too vague to validate the orchestration UX.
            """
        ).strip()
        return ProviderResponse(
            summary="Mapped the task into product signals, risks, and anti-patterns for the orchestration console.",
            raw_text=report,
            artifacts=[
                ArtifactPayload(
                    kind="report",
                    title="Research Brief",
                    file_name="research-brief.md",
                    content=report,
                ),
                ArtifactPayload(
                    kind="json",
                    title="Research Snapshot",
                    file_name="research-snapshot.json",
                    content=request.model_dump_json(indent=2),
                    content_type="application/json",
                ),
            ],
            metadata={"confidence": "high", "stage": request.stage_key},
        )

    def _build_ux(self, request: ProviderRequest, previous_titles: str) -> ProviderResponse:
        report = dedent(
            f"""
            # UX Architecture

            ## Primary Operator Journey
            1. Create or open a project.
            2. Start a run with task context, references, and constraints.
            3. Monitor stage progression from Research through QA.
            4. Inspect a selected stage, review artifacts, and approve gated work.
            5. Rerun a stage when outputs change or a defect is found.

            ## Information Architecture
            - Dashboard: portfolio view of projects and recent runs.
            - Run Detail: pipeline, inspector, controls, and logs in one workspace.
            - Agents: human-readable configuration of role, prompt, provider, and approval behavior.
            - Artifacts: searchable record of markdown, text, json, and generated code files.
            - Settings: provider connectivity and output path controls.

            ## Homepage Brief
            - Tone: calm, technical, operations-focused.
            - Priority signals: run status, blocked approvals, artifact output, and provider/model attribution.
            - Prior inputs considered: {previous_titles}
            """
        ).strip()
        return ProviderResponse(
            summary="Defined the operator journey, control-room IA, and the behavior of the run workspace.",
            raw_text=report,
            artifacts=[
                ArtifactPayload(
                    kind="plan",
                    title="UX Architecture",
                    file_name="ux-architecture.md",
                    content=report,
                )
            ],
            metadata={"confidence": "high", "stage": request.stage_key},
        )

    def _build_design(self, request: ProviderRequest, previous_titles: str) -> ProviderResponse:
        report = dedent(
            f"""
            # Design System Direction

            ## Visual Language
            - Use a neutral dark surface system with bright but disciplined accent colors for status communication.
            - Keep typography sharp and compact so the interface feels like an internal command center, not a marketing site.
            - Stage cards should read as operational units with clear badges, timestamps, and artifact counts.

            ## Layout Guidance
            - Left navigation anchors workspace sections.
            - Top bar communicates the current project, run, and transport controls.
            - Main stage pipeline remains glanceable at all times.
            - Inspector and log panels support fast decision-making without route changes.

            ## Component Notes
            - Status badges must be color-coded and text-first.
            - Selected stage state should be obvious with border contrast and background lift.
            - Artifact viewers should render markdown comfortably for non-programmer stakeholders.

            ## Input References
            - Upstream artifacts considered: {previous_titles}
            """
        ).strip()
        return ProviderResponse(
            summary="Proposed the dashboard visual system and layout rules for a serious orchestration interface.",
            raw_text=report,
            artifacts=[
                ArtifactPayload(
                    kind="spec",
                    title="Design System Spec",
                    file_name="design-system.md",
                    content=report,
                )
            ],
            metadata={"confidence": "medium-high", "stage": request.stage_key},
        )

    def _build_code(self, request: ProviderRequest, previous_titles: str) -> ProviderResponse:
        plan = dedent(
            f"""
            # Code Implementation Plan

            ## Backend
            - FastAPI routes for projects, runs, stages, agents, artifacts, events, and settings.
            - SQLAlchemy models for persistent orchestration state.
            - In-process job runner to execute pending stages and pause at approval gates.

            ## Frontend
            - React + TypeScript shell with sidebar navigation and data polling.
            - Run detail screen with pipeline cards, inspector, and live logs.
            - Artifact browser and settings forms connected to REST endpoints.

            ## Delivery Notes
            - Mock-first provider outputs preserve realistic markdown artifacts for demo and validation.
            - Prior artifacts considered: {previous_titles}
            """
        ).strip()
        sample_component = dedent(
            """
            import type { ReactNode } from 'react';

            type PanelProps = {
              title: string;
              actions?: ReactNode;
              children: ReactNode;
            };

            export function Panel({ title, actions, children }: PanelProps) {
              return (
                <section className="rounded-3xl border border-slate-800 bg-slate-950/80">
                  <header className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                    <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
                    {actions}
                  </header>
                  <div className="p-5">{children}</div>
                </section>
              );
            }
            """
        ).strip()
        return ProviderResponse(
            summary="Produced an implementation plan covering backend orchestration, frontend control-room UI, and delivery strategy.",
            raw_text=plan,
            artifacts=[
                ArtifactPayload(
                    kind="plan",
                    title="Code Plan",
                    file_name="code-plan.md",
                    content=plan,
                ),
                ArtifactPayload(
                    kind="code",
                    title="Sample Panel Component",
                    file_name="sample-panel.tsx",
                    content=sample_component,
                    content_type="text/plain",
                ),
            ],
            metadata={"confidence": "medium", "stage": request.stage_key},
        )

    def _build_qa(self, request: ProviderRequest, previous_titles: str) -> ProviderResponse:
        report = dedent(
            f"""
            # QA Review

            ## Validation Focus
            - Run can be created and started from the dashboard.
            - Stage lifecycle moves through pending, running, waiting for approval, and completed.
            - Artifacts persist to disk and remain readable in the UI.
            - Rerun resets downstream stages and repopulates outputs.

            ## Mock Defect List
            - Check that paused runs do not auto-advance after a page refresh.
            - Verify artifact content viewer handles markdown and json cleanly.
            - Confirm run logs stay ordered when a stage is rerun.

            ## Upstream Inputs
            - Prior artifacts considered: {previous_titles}
            """
        ).strip()
        return ProviderResponse(
            summary="Captured the MVP validation checklist and a realistic set of issues to inspect before handoff.",
            raw_text=report,
            artifacts=[
                ArtifactPayload(
                    kind="qa",
                    title="QA Defect List",
                    file_name="qa-review.md",
                    content=report,
                )
            ],
            metadata={"confidence": "medium-high", "stage": request.stage_key},
        )

    def _build_generic(self, request: ProviderRequest, previous_titles: str) -> ProviderResponse:
        content = dedent(
            f"""
            # Stage Output

            Stage `{request.stage_name}` completed in mock mode.

            - Task: {request.task}
            - Agent: {request.agent_name}
            - Prior artifacts: {previous_titles}
            """
        ).strip()
        return ProviderResponse(
            summary=f"Completed {request.stage_name} in mock mode.",
            raw_text=content,
            artifacts=[
                ArtifactPayload(
                    kind="report",
                    title=f"{request.stage_name} Output",
                    file_name=f"{request.stage_key}.md",
                    content=content,
                )
            ],
            metadata={"confidence": "medium", "stage": request.stage_key},
        )
