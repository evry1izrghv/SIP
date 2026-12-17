import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PROJECT_REPORT_META,
  PROJECT_REPORT_SECTIONS,
  renderFinalReportHtml,
  renderFinalReportMarkdown,
} from './projectReport';
import {transitionVoiceState} from './voiceStateMachine';

const EXPECTED_SECTIONS = [
  'Introduction',
  'Literature Review',
  'Components and Tools Used',
  'System Design and Architecture',
  'Methodology and Working Principle',
  'Implementation and Experimental Setup',
  'Results and Observations',
  'Applications and Future Scope',
  'References',
];

test('projectReport contains all 9 required sections in exact order', () => {
  assert.equal(PROJECT_REPORT_SECTIONS.length, 9);
  const titles = PROJECT_REPORT_SECTIONS.map((s) => s.title);
  assert.deepEqual(titles, EXPECTED_SECTIONS);
  for (const s of PROJECT_REPORT_SECTIONS) {
    assert.ok(s.paragraphs.length > 0, `Section ${s.title} must have paragraphs`);
  }
});

test('renderFinalReportMarkdown and renderFinalReportHtml include metadata and sections', () => {
  const md = renderFinalReportMarkdown();
  const html = renderFinalReportHtml();

  assert.ok(md.includes(PROJECT_REPORT_META.title));
  assert.ok(html.includes(PROJECT_REPORT_META.title));
  assert.ok(html.startsWith('<!DOCTYPE html>'));

  for (const title of EXPECTED_SECTIONS) {
    assert.ok(md.includes(title), `Markdown missing ${title}`);
    assert.ok(html.includes(title), `HTML missing ${title}`);
  }
});

test('voiceStateMachine cleanly exits thinking state on FIRST_AUDIO_BYTE or PLAYBACK_COMPLETE', () => {
  assert.equal(transitionVoiceState('thinking', 'FIRST_AUDIO_BYTE'), 'speaking');
  assert.equal(transitionVoiceState('thinking', 'PLAYBACK_COMPLETE'), 'idle');
  assert.equal(transitionVoiceState('speaking', 'PLAYBACK_COMPLETE'), 'idle');
});
