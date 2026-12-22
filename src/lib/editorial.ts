/**
 * Ressources éditoriales (inspiration seulement, pas des produits en vente).
 * Les fichiers du vendeur restent dans le catalogue et l'espace admin.
 * Les URLs proviennent de Pexels ; aucun média n'est téléchargé dans le projet.
 */

export type LookCategory = "Tous" | "Costumes" | "Cérémonie" | "Détails";

export type LookPhoto = {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<LookCategory, "Tous">;
  src: string;
  alt: string;
  position: string;
  width: number;
  height: number;
  author: string;
  source: string;
};

export type EditorialVideo = {
  id: string;
  tab: string;
  title: string;
  description: string;
  src: string;
  poster: string;
  duration: string;
  author: string;
  source: string;
};

export const PEXELS_LICENSE = "https://www.pexels.com/license/";
export const LOOK_CATEGORIES: LookCategory[] = ["Tous", "Costumes", "Cérémonie", "Détails"];

const photo = (id: number, width = 800, height = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=${height}&w=${width}`;

export const LOOK_PHOTOS: LookPhoto[] = [
  {
    id: "bleu-nuit",
    title: "L’élégance bleu nuit",
    subtitle: "Une silhouette affirmée, des lignes nettes.",
    category: "Costumes",
    src: photo(19109151),
    alt: "Veste de costume bleu nuit présentée sur un mannequin",
    position: "50% 40%",
    width: 3648,
    height: 5472,
    author: "Zayona Fashion",
    source: "https://www.pexels.com/photo/elegant-blazer-on-display-19109151/",
  },
  {
    id: "beige",
    title: "L’essentiel en beige",
    subtitle: "Des tons doux pour une allure intemporelle.",
    category: "Cérémonie",
    src: photo(19531045),
    alt: "Veste beige à la coupe élégante sur un mannequin",
    position: "50% 35%",
    width: 3648,
    height: 5472,
    author: "Zayona Fashion",
    source: "https://www.pexels.com/photo/elegant-blazer-on-display-19531045/",
  },
  {
    id: "noir",
    title: "Le noir, sans détour",
    subtitle: "L’élégance d’un costume sobre et structuré.",
    category: "Cérémonie",
    src: photo(17646927),
    alt: "Portrait d’un homme en costume noir sur fond clair",
    position: "50% 30%",
    width: 3474,
    height: 5211,
    author: "VINCENT NYONI",
    source: "https://www.pexels.com/photo/portrait-of-man-in-black-suit-17646927/",
  },
  {
    id: "gris",
    title: "Le gris, une signature",
    subtitle: "Une coupe croisée et une palette sobre.",
    category: "Costumes",
    src: photo(36203254),
    alt: "Portrait d’un homme en costume croisé gris à double boutonnage",
    position: "50% 30%",
    width: 4016,
    height: 5622,
    author: "Chukwuka Prosper",
    source: "https://www.pexels.com/photo/portrait-of-confident-man-in-stylish-suit-36203254/",
  },
  {
    id: "atelier",
    title: "L’art de la coupe",
    subtitle: "Les silhouettes prennent forme sur le mannequin.",
    category: "Détails",
    src: photo(6765639),
    alt: "Vestes de costume et mètre ruban dans un atelier de tailleur",
    position: "50% 45%",
    width: 3835,
    height: 5752,
    author: "Tima Miroshnichenko",
    source: "https://www.pexels.com/photo/a-black-suit-jacket-on-a-mannequin-with-tape-measure-6765639/",
  },
  {
    id: "montre",
    title: "Le détail qui change tout",
    subtitle: "Une montre, une cravate, une silhouette soignée.",
    category: "Détails",
    src: photo(15291697),
    alt: "Gros plan sur les mains d’un homme ajustant sa cravate et sa montre",
    position: "50% 45%",
    width: 4000,
    height: 6000,
    author: "Gökhan Yetimova",
    source: "https://www.pexels.com/photo/close-up-of-man-hands-over-suit-15291697/",
  },
  {
    id: "croise",
    title: "Le costume croisé",
    subtitle: "Une coupe de caractère, inspirée de vos références.",
    category: "Costumes",
    src: photo(20818922),
    alt: "Homme en costume croisé devant une architecture classique",
    position: "50% 32%",
    width: 4000,
    height: 6000,
    author: "Rahib Hamidov",
    source: "https://www.pexels.com/photo/elegant-man-posing-in-a-suit-20818922/",
  },
  {
    id: "boutons",
    title: "Les finitions comptent",
    subtitle: "Le geste précis qui complète la tenue.",
    category: "Détails",
    src: photo(40450831),
    alt: "Homme en costume ajustant ses boutons de manchette",
    position: "50% 50%",
    width: 2000,
    height: 3000,
    author: "Jéssica Norato de Lima",
    source: "https://www.pexels.com/photo/elegant-man-in-suit-adjusting-cufflinks-40450831/",
  },
];

export const EDITORIAL_VIDEOS: EditorialVideo[] = [
  {
    id: "coupe",
    tab: "Présentation",
    title: "La coupe prend vie",
    description: "Découvrez le travail d’une veste : les proportions, les épaules et les ajustements.",
    src: "https://videos.pexels.com/video-files/6764961/6764961-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/6764961/pexels-photo-6764961.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200",
    duration: "00:38",
    author: "Tima Miroshnichenko",
    source: "https://www.pexels.com/video/a-tailor-working-on-a-new-jacket-6764961/",
  },
  {
    id: "mesures",
    tab: "Démonstration",
    title: "L’importance des mesures",
    description: "Un tailleur prend les mesures d’un client : une démonstration du travail de précision.",
    src: "https://videos.pexels.com/video-files/6765479/6765479-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/6765479/pexels-photo-6765479.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200",
    duration: "00:26",
    author: "Tima Miroshnichenko",
    source: "https://www.pexels.com/video/a-couturier-taking-the-body-measurement-of-a-man-6765479/",
  },
  {
    id: "essayage",
    tab: "Essayage",
    title: "Du mannequin à la tenue",
    description: "L’essayage permet d’observer le tombé du costume et d’ajuster les derniers détails.",
    src: "https://videos.pexels.com/video-files/6764966/6764966-hd_1920_1080_25fps.mp4",
    poster: "https://images.pexels.com/videos/6764966/pexels-photo-6764966.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200",
    duration: "00:36",
    author: "Tima Miroshnichenko",
    source: "https://www.pexels.com/video/young-man-trying-on-handmade-suit-6764966/",
  },
];

export function photoHighResolution(src: string) {
  const url = new URL(src);
  url.searchParams.delete("fit");
  url.searchParams.delete("h");
  url.searchParams.set("w", "1600");
  return url.toString();
}
