---
title: Lecture Studio
emoji: 📚
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
---

# Lecture Studio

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

Create a private Space with the Docker SDK and push this repository branch to the Space's main branch. In the Space's Settings, add ANTHROPIC_API_KEY as a Secret. Add OPENAI_API_KEY as a second Secret if you want spoken narration. The Space supplies its application hostname at runtime. Keep the Space private while using your own provider keys.
