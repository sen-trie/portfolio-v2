import featuredData from '#lib/db/art-video.json';

export const projects = Object.values(featuredData).map((project, index) => {
	const mobile = index === 0 ? 'calc(100vw - 24px)' : 'calc(50vw - 17px)';
	const desktop = index < 2 ? 'min(488px, 50vw - 24px)' : 'min(320px, 33.333vw - 21px)';
	return { ...project, sizes: `(max-width: 768px) ${mobile}, ${desktop}` };
});
