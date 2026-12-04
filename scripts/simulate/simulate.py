#!/usr/bin/env python3
"""Simulate a user <-> workbench conversation with two isolated headless Claude Code sessions.

The "facilitator" is a normal Claude Code session with this repo loaded as a plugin, so it
uses the skills exactly as a real user would get them. The "user" is a separate session with
a persona system prompt and no tools. Neither sees the other's context: only the text of each
message is passed across.

Steer mid-run by writing into <run-dir>/steer.md; it is delivered to the persona once as a
private [Director note] before its next message, then cleared.

  python3 scripts/simulate/simulate.py --persona scripts/simulate/personas/ministry-pm.md --turns 6
"""
import argparse, datetime, json, pathlib, subprocess, sys, uuid

REPO = pathlib.Path(__file__).resolve().parents[2]


def claude(cwd, session, first, prompt, flags):
    cmd = ["claude", "-p", "--output-format", "json", *flags]
    cmd += ["--session-id", session] if first else ["--resume", session]
    res = subprocess.run(cmd, input=prompt, cwd=cwd, capture_output=True, text=True)
    if res.returncode:
        sys.exit(f"claude failed in {cwd}:\n{res.stderr or res.stdout}")
    return json.loads(res.stdout)["result"].strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--persona", required=True, help="persona system prompt file")
    ap.add_argument("--turns", type=int, default=6, help="max user messages")
    ap.add_argument("--opener", help="fixed first user message (default: persona writes it)")
    ap.add_argument("--run-dir", help="default: sim-runs/<timestamp>")
    ap.add_argument("--facilitator-model", default=None)
    ap.add_argument("--persona-model", default="sonnet")
    ap.add_argument("--persona-effort", default="medium")
    a = ap.parse_args()

    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    run = pathlib.Path(a.run_dir or REPO / "sim-runs" / stamp).resolve()
    project, persona_dir = run / "project", run / "persona"  # separate cwds = separate memory/history
    for d in (project, persona_dir):
        d.mkdir(parents=True, exist_ok=True)
    steer, transcript = run / "steer.md", run / "transcript.md"
    steer.touch()

    fac_id, user_id = str(uuid.uuid4()), str(uuid.uuid4())
    fac_flags = ["--plugin-dir", str(REPO), "--permission-mode", "acceptEdits"]
    if a.facilitator_model:
        fac_flags += ["--model", a.facilitator_model]
    user_flags = ["--system-prompt-file", str(pathlib.Path(a.persona).resolve()),
                  "--tools", "", "--model", a.persona_model, "--effort", a.persona_effort]

    def log(who, text):
        with transcript.open("a") as f:
            f.write(f"## {who}\n\n{text}\n\n")
        print(f"\n--- {who} ---\n{text}", flush=True)

    def take_steer():
        note = steer.read_text().strip()
        steer.write_text("")
        return f"[Director note: {note}]\n\n" if note else ""

    print(f"run dir: {run}\nsteer:   echo '...' > {steer}")
    transcript.write_text(f"# Simulated workbench conversation ({stamp})\n\n")

    user_msg = a.opener or claude(persona_dir, user_id, True,
        take_steer() + "You've just opened Claude Code, which has the Code for Canada workbench "
        "installed. Write your first message.", user_flags)
    user_first = a.opener is not None

    for turn in range(a.turns):
        if user_msg == "[END]":
            break
        log("User", user_msg)
        reply = claude(project, fac_id, turn == 0, user_msg, fac_flags)
        log("Assistant", reply)
        user_msg = claude(persona_dir, user_id, user_first and turn == 0,
            take_steer() + f"The assistant replied:\n\n{reply}\n\nWrite your next message.",
            user_flags)

    print(f"\ntranscript: {transcript}")
    print(f"facilitator session: claude --resume {fac_id}   (run from {project})")


if __name__ == "__main__":
    main()
