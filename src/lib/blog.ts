export interface Post {
  id: string;
  slug: string;
  category: string;
  date: string;
  image: string;
}

export const posts: Post[] = [
  {
    id: 'post1',
    slug: 'benefits-of-natural-rituals',
    category: 'Wellness',
    date: '2024-05-10',
    image: '/images/lifestyle/habitudes.jpg'
  },
  {
    id: 'post2',
    slug: 'morning-routine-for-energy',
    category: 'Rituals',
    date: '2024-05-08',
    image: '/images/lifestyle/wellness.jpg'
  },
  {
    id: 'post3',
    slug: 'deep-sleep-guide',
    category: 'Sleep',
    date: '2024-05-05',
    image: '/images/lifestyle/system.jpg'
  }
];
