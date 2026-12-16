export const categories = ['All', 'Animation', 'Motion', 'Models', 'Stills'];

// Singapore dates from YouTube releases and community posts, falling back to
// embedded artwork metadata. Undated works retain their relative order at the end.
export const gallery = [
	{
		date: '2026-12-04', // https://youtu.be/_SSabaKPE3w
		image: 'yt_blood_bunny.jpg',
		video: 'blood_bunny',
		alt: 'Blood Bunny — Reisen in a bamboo forest',
		tags: ['Animation']
	},
	{
		date: '2026-09-09', // https://youtu.be/r40OBS0Tp04
		image: 'yt_foggy_window.jpg',
		video: 'foggy_window',
		alt: 'Foggy Window — Cirno sitting beside her reflection',
		tags: ['Animation']
	},
	{
		date: '2026-08-14', // https://youtu.be/RDLq9oe6zMk
		image: 'yt_spell_practice.jpg',
		video: 'spell_practice',
		alt: 'Spell Practice — Reimu framed by a circle of glowing charms',
		tags: ['Animation']
	},
	{
		date: '2026-12-06', // https://youtu.be/s4V8CU6rRoU
		image: 'reisen.webp',
		alt: 'Manager Reisen from Touhou Hero of Ice Fairy',
		tags: ['Models'],
		views: [
			{ image: 'reisen/model.webp', alt: 'Manager Reisen in a full-body T-pose' },
			{
				image: 'reisen/pose.webp',
				alt: 'Manager Reisen posed beside the character reference in Blender'
			},
			{ image: 'reisen/nodes.webp', alt: 'Blender Geometry Nodes setup for Manager Reisen' }
		]
	},
	{
		date: '2026-11-07', // https://www.youtube.com/post/UgkxpBevu2IZf5RQAmuWC0U-3Oo4fGIvTCav
		image: 'cirno_new.webp',
		alt: 'Cirno reaching toward the viewer',
		tags: ['Stills']
	},
	{
		date: '2026-10-11', // https://www.youtube.com/post/UgkxTT9Gl7amxp5iOiS_l5TaPiPYvwh3TIBs
		image: 'dai_glitter.webp',
		motion: 'dai_glitter',
		alt: 'Daiyousei flying through a glittering sky',
		tags: ['Motion']
	},
	{
		date: '2026-09-13', // https://www.youtube.com/post/UgkxeznJlM_S9wdVhxhp7hCCo7lvy2cXOxib
		image: 'ice_cream.webp',
		motion: 'ice_cream',
		alt: 'Cirno holding an ice cream cone',
		tags: ['Motion']
	},
	{
		date: '2026-09-03', // https://www.youtube.com/post/Ugkx3g2zPNdInDJpdkllw3heb-BA5NkTPune
		image: 'groove.webp',
		video: 'groove',
		loop: true,
		alt: 'Tewi dancing against a pink backdrop',
		tags: ['Animation']
	},
	{
		date: '2026-08-21', // https://www.youtube.com/post/UgkxpRahaVG_PUSCJbCYspkU2S0ueIER5K7M
		image: 'reimu_sky.webp',
		motion: 'reimu_sky',
		alt: 'Reimu beneath a glowing yin-yang symbol',
		tags: ['Motion']
	},
	{
		date: '2026-07-15', // https://www.youtube.com/post/Ugkxq77LFMwB9FUGDr2bJMzepDhxaAtHeY3N
		image: 'cirno_rose.webp',
		motion: 'cirno_rose',
		alt: 'Cirno holding a blue rose',
		tags: ['Motion']
	},
	{
		date: '2026-06-06', // https://www.youtube.com/post/UgkxLkS2_SubIX-q6nUkHDhDRzztrx44PXef
		image: 'fairy.jpg',
		alt: 'The Greatest Fairy poster',
		tags: ['Stills']
	},
	{
		date: '2026-07-09', // https://youtu.be/5KUGsh6pAzo
		image: 'vid_icehero.jpg',
		video: 'vid_icehero',
		alt: 'Ice hero in action',
		tags: ['Animation']
	},
	{
		date: '2026-04-10', // https://youtu.be/6TY0aVMkcQA
		image: 'vid_misty.jpg',
		video: 'vid_misty',
		alt: 'A steaming cup of tea',
		tags: ['Animation']
	},
	{
		date: '2026-01-17', // XMP ModifyDate
		image: 'izakaya_bg_art.jpg',
		alt: 'Isometric café in daylight',
		tags: ['Models', 'Stills']
	},
	{
		date: '2026-01-17', // XMP ModifyDate
		image: 'izakaya_bg_dev.jpg',
		alt: 'Isometric café at night',
		tags: ['Models', 'Stills']
	},
	{
		date: '2025-11-01', // https://youtu.be/Pz1UxXrZZfQ
		image: 'broom_tb.jpg',
		video: 'vid_broom',
		alt: 'Flying on a broomstick',
		tags: ['Animation']
	},
	{
		date: '2025-10-11', // https://youtu.be/uL5wUaUo4WY
		image: 'laser_tb.jpg',
		video: 'vid_laser',
		alt: 'Magical laser blast',
		tags: ['Animation']
	},
	{
		date: '2025-06-07', // XMP CreateDate
		image: 'ono.jpg',
		alt: 'Portrait in an orange hat',
		tags: ['Stills']
	},
	{
		date: null,
		image: 'pic6.webp',
		alt: 'Illustrated Nahida portrait',
		tags: ['Stills']
	},
	{
		date: '2025-09-06', // https://youtu.be/exJgukuE5tw
		image: 'vid7.jpg',
		video: 'vid7',
		alt: 'Basil Club café showcase',
		tags: ['Models']
	},
	{
		date: '2025-09-07', // https://youtu.be/qzDvsMWqtHQ
		image: 'pic12.png',
		alt: 'Keiki with a chocolate cake for the Idolatrize World café mix',
		tags: ['Stills']
	},
	{
		date: null,
		image: 'pic11.webp',
		alt: 'Character study on a checkerboard',
		tags: ['Stills']
	},
	{
		date: '2024-07-20', // https://youtu.be/k7CfJacTxsc
		image: 'vid6.jpg',
		video: 'vid6',
		alt: 'Spy in a concrete hallway',
		tags: ['Animation']
	},
	{
		date: '2025-06-06', // XMP CreateDate
		image: 'pic14.jpg',
		alt: 'Black cat against a purple sky',
		tags: ['Stills']
	},
	{
		date: '2025-06-07', // XMP ModifyDate
		image: 'pic13.jpg',
		alt: 'Potted plant in warm light',
		tags: ['Stills']
	},
	{
		date: '2024-06-21', // https://youtu.be/SXCf_n_2vvM
		image: 'vid5.jpg',
		video: 'vid5',
		alt: 'Team Fortress 2 character performance',
		tags: ['Animation']
	},
	{
		date: '2024-03-21', // https://youtu.be/Dzp9KZ02OSg
		image: 'vid4.jpg',
		video: 'vid4',
		alt: 'Bocchi the Slime title sequence',
		tags: ['Motion', 'Animation']
	},
	{
		date: '2024-03-25', // XMP ModifyDate
		image: 'pic5.png',
		alt: 'Character floating beside Earth',
		tags: ['Stills']
	},
	{
		date: null,
		image: 'vid3.jpg',
		video: 'vid3',
		alt: 'Nahida close-up',
		tags: ['Animation']
	},
	{
		date: '2023-12-29', // XMP ModifyDate
		image: 'pic10.png',
		alt: 'Armoured figure in the rain',
		tags: ['Stills']
	},
	{
		date: '2023-12-21', // XMP ModifyDate
		image: 'pic9.png',
		alt: 'An astronaut standing under a spotlight',
		tags: ['Stills']
	},
	{
		date: '2023-12-21', // XMP ModifyDate
		image: 'pic8.png',
		alt: 'Creature emerging from a brick wall',
		tags: ['Stills']
	},
	{
		date: null,
		image: 'vid2.jpg',
		video: 'vid2',
		alt: 'A statue comes to life',
		tags: ['Animation']
	},
	{
		date: null,
		image: 'pic3.png',
		alt: 'A group beneath cherry blossoms',
		tags: ['Stills']
	},
	{
		date: null,
		image: 'pic2.png',
		alt: 'Group portrait beneath a blue sky',
		tags: ['Stills']
	},
	{
		date: null,
		image: 'pic1.png',
		alt: 'Two characters in a framed landscape',
		tags: ['Stills']
	}
].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
