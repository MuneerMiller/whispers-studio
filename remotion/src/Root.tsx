import React from 'react';
import {Composition} from 'remotion';
import {WhisperReel, reelDuration} from './WhisperReel';
import {StoryReel, storyDuration} from './StoryReel';
import {MemeCarousel, memeCarouselMeta} from './MemeCarousel';
import {ChatReel, chatReelMeta} from './ChatReel';
import {ThreadReel, threadReelMeta} from './ThreadReel';
import {SceneReel, sceneReelMeta} from './SceneReel';
import {TierList, tierListMeta, NotesReel, notesReelMeta, SearchReel, searchReelMeta, TwistReel, twistReelMeta, VoiceStory, voiceStoryMeta, BingoCard} from './MoreReels';
import {StoryboardReel, storyboardMeta} from './StoryboardReel';
import {SaidReel, saidReelMeta} from './SaidReel';
import {LockReel, lockReelMeta, CensorReel, censorReelMeta, ReceiptReel, receiptReelMeta} from './PhoneFormats';
import {Toon, Story} from './Toon';
import {Film} from './Film';
import {StoryTime} from './StoryTime';
import {Phone3D} from './Phone3D';
import {TextReel, textReelMetadata} from './TextReel';
import {PromptPost, promptDuration} from './PromptPost';
import {VerdictReel, verdictDuration, BrollReel, brollDuration, BgPreview, Carousel, carouselCount} from './Formats';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="WhisperReel" component={WhisperReel} durationInFrames={reelDuration} fps={30} width={1080} height={1920} />
    <Composition id="StoryReel" component={StoryReel} durationInFrames={storyDuration} fps={30} width={1080} height={1920} />
    <Composition id="VerdictReel" component={VerdictReel} durationInFrames={verdictDuration} fps={30} width={1080} height={1920} />
    <Composition id="BrollReel" component={BrollReel} durationInFrames={brollDuration} fps={30} width={1080} height={1920} />
    <Composition id="BgDrop" component={BgPreview} defaultProps={{kind: 'drop' as const}} durationInFrames={360} fps={30} width={1080} height={1920} />
    <Composition id="BgSpiro" component={BgPreview} defaultProps={{kind: 'spiro' as const}} durationInFrames={360} fps={30} width={1080} height={1920} />
    <Composition id="Carousel" component={Carousel} durationInFrames={carouselCount} fps={30} width={1080} height={1350} />
    <Composition id="PromptPost" component={PromptPost} durationInFrames={promptDuration} fps={30} width={1080} height={1920}
      defaultProps={{question: 'What have you never said out loud?', sub: 'Not to anyone. Not even once.', cta: 'Say it anonymously · link in bio', seed: 0}} />
    <Composition id="TextReel" component={TextReel} calculateMetadata={textReelMetadata} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{layout: 'question' as const, bg: 'gradient' as const, title: 'What have you never said out loud?', cta: 'Say it in the comments', seconds: 9}} />
    <Composition id="MemeCarousel" component={MemeCarousel} calculateMetadata={memeCarouselMeta} durationInFrames={8} fps={30} width={1080} height={1350}
      defaultProps={{hook: 'Things everyone does but nobody admits', slides: ['Rehearsing an argument in the shower and winning'], question: 'Which one is you?'}} />
    <Composition id="ChatReel" component={ChatReel} calculateMetadata={chatReelMeta} durationInFrames={600} fps={30} width={1080} height={1920}
      defaultProps={{hook: 'She thought the screenshot was private', contact: 'Sam', messages: [{from: 'them' as const, text: 'hey'}], question: 'What would you do?'}} />
    <Composition id="ThreadReel" component={ThreadReel} calculateMetadata={threadReelMeta} durationInFrames={600} fps={30} width={1080} height={1920}
      defaultProps={{mode: 'dm' as const, contact: 'Sam', items: [{from: 'them', text: 'hey'}, {from: 'me', text: 'hi'}]}} />
    <Composition id="SceneReel" component={SceneReel} calculateMetadata={sceneReelMeta} durationInFrames={600} fps={30} width={1080} height={1920}
      defaultProps={{beats: [{caption: 'test', set: 'flat' as const}], cast: {}}} />
    <Composition id="TierList" component={TierList} calculateMetadata={tierListMeta} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{title: 'Breakup excuses', items: [{text: "It's not you", tier: 'D' as const}], question: 'Wrong tier?'}} />
    <Composition id="NotesReel" component={NotesReel} calculateMetadata={notesReelMeta} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{title: 'unsent', lines: ['hi'], question: 'Would you send it?'}} />
    <Composition id="SearchReel" component={SearchReel} calculateMetadata={searchReelMeta} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{hook: 'Things we search at 3am', query: 'is it normal to ', suggestions: ['miss someone you never dated'], question: 'Which one have you searched?'}} />
    <Composition id="LockReel" component={LockReel} calculateMetadata={lockReelMeta} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{time: '2:47', date: 'Sunday 14 December', items: []}} />
    <Composition id="CensorReel" component={CensorReel} calculateMetadata={censorReelMeta} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{lines: []}} />
    <Composition id="ReceiptReel" component={ReceiptReel} calculateMetadata={receiptReelMeta} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{store: '', when: '', items: [], total: ''}} />
    <Composition id="SaidReel" component={SaidReel} calculateMetadata={saidReelMeta} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{label: 'things my mom says', lines: ['did you eat?'], last: "i'm proud of you."}} />
    <Composition id="TwistReel" component={TwistReel} calculateMetadata={twistReelMeta} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{hook: 'Guess the ending', setup: ['line'], ending: 'twist', question: 'Did you guess it?'}} />
    <Composition id="VoiceStory" component={VoiceStory} calculateMetadata={voiceStoryMeta} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{hook: 'story', words: [{w: 'hi', s: 0, e: 1}], question: 'What would you do?'}} />
    <Composition id="BingoCard" component={BingoCard} durationInFrames={1} fps={30} width={1080} height={1350}
      defaultProps={{title: 'Red flag bingo', cells: Array.from({length: 24}, (_, i) => `cell ${i + 1}`), question: 'How many did you get?'}} />
    <Composition id="StoryboardReel" component={StoryboardReel} calculateMetadata={storyboardMeta} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={{scenes: [{type: 'slam' as const, text: 'Say the thing.'}]}} />
    <Composition id="Story" component={Story} durationInFrames={30} fps={30} width={1080} height={1920}
      defaultProps={{words: [], duration: 1, shots: [{at: 0, set: 'cafe' as const}], cast: {}}}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil(((props as any).duration + ((props as any).end ? 3 : 0.6)) * 30)})} />
    <Composition id="Toon" component={Toon} durationInFrames={30} fps={30} width={1080} height={1920}
      defaultProps={{words: [], duration: 1, shots: [{at: 0, cam: {x: 0, y: 0, zoom: 1}}], cast: {}}}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil(((props as any).duration + ((props as any).end ? 2.6 : 0.6)) * 30)})} />
    <Composition id="Film" component={Film} durationInFrames={30} fps={30} width={1080} height={1920}
      defaultProps={{hook: '', words: [], duration: 1, shots: [{type: 'call' as const, at: 0, name: 'Mom'}]}}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil(((props as any).duration + ((props as any).end ? 2.4 : 0.6)) * 30)})} />
    <Composition id="StoryTime" component={StoryTime} durationInFrames={30} fps={30} width={1080} height={1920}
      defaultProps={{hook: '', words: [], duration: 1}}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil(((props as any).duration + ((props as any).end ? 2.4 : 0.6)) * 30)})} />
    <Composition id="Phone3D" component={Phone3D} durationInFrames={150} fps={30} width={1080} height={1920}
      defaultProps={{hook: 'She saw the notification first.', messages: [{from: 'them' as const, text: 'did you tell her yet?'}, {from: 'me' as const, text: 'tell her what'}, {from: 'them' as const, text: 'about us'}, {from: 'me' as const, text: 'delete this'}]}} />
  </>
);
