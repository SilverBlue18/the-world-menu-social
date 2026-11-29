// main.js — The World Menu · ketchup in cut paper, natural colours
const cv = document.getElementById('c'); cv.width = 1080; cv.height = 1920;
await document.fonts.ready;
const story = await (await fetch('story.json')).json();
const F = await import('./film.js'); await F.init(story, cv);
window.DUR = story.dur;
window.render = t => F.render(t);
window.READY = true;
