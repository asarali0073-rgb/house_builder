export const CDN =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

export const IMG = {
  plate: CDN + 'hf_20261211_091429_cd32b187-b886-487e-a3bd-445c4f4c09cf.png',
  gallery: CDN + 'hf_20261211_091400_d96c2f2d-88e6-4e09-8dca-34af356060e3.png',
  process: CDN + 'hf_20261211_091403_907c1310-d2e2-4d83-9f67-623cd096170e.png',
  band: CDN + 'hf_20261211_091407_3a5e19ff-1859-45a5-9215-a92b39bdf22b.png',
};

export const BUILD =
  CDN + 'hf_20261211_103652_486a9bb0-be56-46eb-802b-06dc5a156977.mp4';

// Higgsfield image proxy (resizes + converts to webp)
export const H = (u, w = 1600) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(u)}&w=${w}&q=85`;

export const PROJECTS = [
  { t: ['Cliff', 'House'], v: 2140000, cell: [0, 0],
    txt: 'A modern coastal villa with panoramic sea views, natural textures and seamless indoor-outdoor living on a dramatic clifftop site.' },
  { t: ['Sun', 'Terrace'], v: 3480000, cell: [1, 0],
    txt: 'A low limestone house stepping down the headland, built around an infinity pool that faces the evening sun.' },
  { t: ['Olive', 'Steps'], v: 1760000, cell: [0, 1],
    txt: 'Two stacked whitewashed floors with deep shaded balconies, set among old olive trees and dry-stone terraces.' },
  { t: ['Cypress', 'Court'], v: 1290000, cell: [1, 1],
    txt: 'A quiet courtyard villa with blue-grey shutters and hand-laid stone walls, restored and extended for a family.' },
];

export const STAGES = [
  { b: '01', label: 'Stage / Design', h: ['It starts on paper,', 'not on the cliff.'],
    p: 'Surveys, structure and permits come first. We draw the house around the rock, the wind and the view before a single stake goes in.',
    list: ['Site survey', 'Design & permits', 'Fixed price'], cell: [0, 0],
    cap: ['Cliff House', 'Site survey 2022'] },
  { b: '02', label: 'Stage / Structure', h: ['We get the bones', 'right first.'],
    p: 'Foundations anchored into the limestone, a concrete frame poured in stages and inspected at every floor.',
    list: ['Foundations', 'Concrete frame', 'Roof & shell'], cell: [1, 0],
    cap: ['Cliff House', 'Shell complete 2023'] },
  { b: '03', label: 'Stage / Build', h: ['From foundation', 'to final detail.'],
    p: 'We manage every stage with precision and care, from site preparation and structural work to finishes that bring your home to life.',
    list: ['Structure & shell', 'Interiors & finishes', 'Final handover'], cell: [0, 1],
    cap: ['Cliff House', 'Completed 2024'] },
  { b: '04', label: 'Stage / Handover', h: ['Done means', 'signed off.'],
    p: 'Snagging closed, certificates filed, keys handed over, and a ten-year structural warranty that starts the day you move in.',
    list: ['Snagging & sign-off', 'Certificates & docs', 'Warranty & aftercare'], cell: [1, 1],
    cap: ['Cliff House', 'Handed over 2024'] },
];
