---
title: Lecture Studio
emoji: 📚
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
---

# Lecture Studio

## What the tool does

Lecture Studio turns a topic, subject, class level, and time limit into a teachable lesson. Claude writes a chapter outline and explanations, creates annotated diagrams, adds blackboard notes and vocabulary, and includes worked examples, practice questions, and an activity. Teachers can use it to prepare or present a lesson. Students can replay a section and ask the tutor follow-up questions.

The player supports captions and optional OpenAI narration. Export JSON to reopen a lecture later, print a PDF with the board and figures, or record the lesson as a video. A refresh in the same tab restores the current session.

## Set up Claude

Enter an Anthropic API key in **Claude settings**, choose a model, and select **Test Claude connection**. An entered key is kept in page memory and sent to the server for requests. It clears on refresh. For a private hosted Space, an administrator can instead store the key in the Space setting named `ANTHROPIC_API_KEY`.

| Model | When to use it |
|---|---|
| Claude Sonnet 5.5 | Recommended for full lessons with figures and questions. |
| Claude Haiku 5.5 | Lower-cost option for short drafts or simpler topics. |
| Claude Opus 5.5 | Higher-cost option for difficult topics and worked explanations. |

Generate science and social science lessons with your own Anthropic API key. Each lesson includes narrated chalkboard notes, an activity, knowledge checks, and an exit ticket. The original water-states lesson is available separately as `water-states-lecture.html`.

## Start on Windows

1. Extract the ZIP and make sure Node.js 20 or newer is installed.
2. If the machine already has an `ANTHROPIC_API_KEY` environment variable, launch normally. Otherwise create a file named `.env.local` next to `package.json` with `ANTHROPIC_API_KEY=your-key`. Keep that file private. You may also use `ANTHROPIC_MODEL` to select a different model available to your Anthropic account.
3. Double-click **Start-Lecture-Studio.cmd**. Keep its window open while using the studio. The app opens at http://127.0.0.1:4178/.

## Generate and reuse lectures

Enter a topic, subject, grade and duration. Add your syllabus or source notes if you want Claude to use them, then select **Generate with Claude**. Play the lecture, jump between chapters, or open the handout. Use **Export lecture JSON** to save a lesson and **Import a lecture JSON** to reopen it without a new Claude request.

Subject profiles cover Integrated Science (shown as Science), Physics, Chemistry, Biology, Maths and Social science. The app adjusts the teaching depth by standard. Lessons progress from a worked example to guided practice and then an independent problem or scenario.

Generation sends the topic and any supplied notes to Anthropic. Claude plans diagram labels and their order, and the player animates them during playback.

Select **Ask about this lecture** to pause and ask Claude a follow-up question. The tutor receives the current explanation, board notes and lecture outline. Chat history lasts while the player stays open. The tutor uses the same Claude key as lecture generation.

Use **Save lecture as PDF** in the player or on the completion screen. Choose **Save as PDF** in the browser print dialog. The document includes the full narrated text, blackboard notes, diagrams, questions, and activities.

To make a video, select **Record lecture** before starting playback. Choose the Lecture Studio tab and enable **Share tab audio** if your browser offers it. Play the lesson, then select **Stop recording** to finish early, or let the recording stop when the lecture ends. Select **Download video** to keep the file. The browser determines the format, generally WebM or MP4.

Set `OPENAI_API_KEY` in your environment or in `.env.local` to hear generated lectures narrated by OpenAI. The player sends narration text to OpenAI and lets you choose the voice. The default model is `gpt-4o-mini-tts`. Set `OPENAI_TTS_MODEL` to override it with a compatible Speech API model. If OpenAI audio is unavailable, the player shows the error and continues with captions. Start or restart the local server after changing either key or the model.

A refresh in the same tab restores the form, latest lecture, playback position, answers, and tutor chat. Playback restarts paused. Use the export buttons to keep a copy after closing the tab. Download recorded video before refreshing or leaving the player.

## Run on Hugging Face Spaces

Create a private Space with the Docker SDK and push this repository branch to the Space's main branch. Use the Studio's Claude settings to enter a key for the current page or add ANTHROPIC_API_KEY as a Space Secret for the private deployment. Add OPENAI_API_KEY as a second Secret if you want spoken narration. The Space supplies its application hostname at runtime. Keep the Space private while using your own provider keys.

## Distribute Lecture Studio on Windows

On Windows x64, run `npm ci` and `npm run installer:win` to create an installer under `release/`. The installed copy starts a loopback-only server and opens the default browser. Use the Lecture Studio icon in the Windows notification area to reopen the browser, check for updates, or quit. Node.js is bundled in the installer. The recipient supplies an Anthropic API key in Claude settings. OpenAI narration is optional and can use an `OPENAI_API_KEY` environment variable on the recipient's computer.

The Windows installer workflow runs on pushes to `hugging-face` and uploads the installer as a GitHub Actions artifact. To enable signed public updates from the private source repository, configure these settings on the source repository:

| Setting | Value |
| --- | --- |
| Actions variable `WINDOWS_RELEASE_REPOSITORY` | The `owner/name` of a separate public repository for installers |
| Actions secret `WINDOWS_RELEASE_TOKEN` | A token with Contents write access limited to that downloads repository |
| Actions secret `WINDOWS_SIGNING_CERTIFICATE` | Base64-encoded Windows Authenticode code-signing PFX |
| Actions secret `WINDOWS_SIGNING_PASSWORD` | The PFX password |

The workflow builds and smoke-tests a versioned installer, verifies its signature, then publishes the installer and update metadata. Recipients should install the first signed release. After that, the studio checks for a new version on launch and offers **Update and restart**. A build without a configured release repository is available as a manual test installer and has no automatic update feed.
