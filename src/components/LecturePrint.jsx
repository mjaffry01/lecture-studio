import React from 'react';
import { BlackboardVisuals } from './BlackboardVisuals';

export function LecturePrint({ frontMatter, chapters, handout }) {
  return (
    <article className="lecture-print">
      <header>
        <h1>{frontMatter.title}</h1>
        <p>{frontMatter.subtitle} · {frontMatter.audience}</p>
        <h2>Learning objectives</h2>
        <ul>{frontMatter.objectives.map(item => <li key={item.id}>{item.verb} {item.text}</li>)}</ul>
      </header>
      {chapters.map(chapter => (
        <section key={chapter.id}>
          <h2>{chapter.title}</h2>
          {chapter.cases && <p><strong>Problem types covered</strong> {chapter.cases.join(' · ')}</p>}
          {chapter.beats.map(beat => (
            <div key={beat.id} className="print-lecture-beat">
              <p className="print-transcript">{beat.spoken}</p>
              <div className="print-board">
                <h3>Blackboard</h3>
                <ul>{beat.notes.map((note, index) => <li key={index}>{note.text}</li>)}</ul>
              </div>
              {(beat.sceneState?.visual || chapter.scene !== 'generated') && (
                <div className="print-diagram">
                  <BlackboardVisuals scene={chapter.scene} sceneState={beat.sceneState} progress={1} />
                </div>
              )}
              {beat.question && (
                <div className="print-question">
                  <p><strong>Question</strong> {beat.question.prompt}</p>
                  <ol type="A">{beat.question.options?.map(option => <li key={option.id}>{option.label}</li>)}</ol>
                  <p><strong>Explanation</strong> {beat.question.answerSpoken}</p>
                </div>
              )}
            </div>
          ))}
        </section>
      ))}
      {frontMatter.vocabulary.length > 0 && (
        <section>
          <h2>Key vocabulary</h2>
          <dl>{frontMatter.vocabulary.map(item => (
            <React.Fragment key={item.term}>
              <dt>{item.term}</dt><dd>{[item.def, item.wordMeaning, item.example, item.recall].filter(Boolean).join(' ')}</dd>
            </React.Fragment>
          ))}</dl>
        </section>
      )}
      {handout?.experiments?.map((activity, index) => (
        <section key={index}>
          <h2>{activity.title}</h2>
          <p>{activity.materials}</p>
          <ol>{activity.steps.map((step, stepIndex) => <li key={stepIndex}>{step}</li>)}</ol>
        </section>
      ))}
    </article>
  );
}
