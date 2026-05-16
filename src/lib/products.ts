export interface Product {
  id: string;
  slug: string;
  price: number;
  comparePrice?: number;
  tags: string[];
  image: string;
}

export const products: Product[] = [
  {
    id: 'calma',
    slug: 'calma',
    price: 299,
    comparePrice: 399,
    tags: ['Relaxation', 'Sleep'],
    image: '/images/products/calma-jar-1.png'
  },
  {
    id: 'immuno',
    slug: 'immuno',
    price: 349,
    comparePrice: 449,
    tags: ['Immunity', 'Natural'],
    image: '/images/products/immuno-jar.png'
  },
  {
    id: 'metabo',
    slug: 'metabo',
    price: 329,
    comparePrice: 429,
    tags: ['Energy', 'Metabolism'],
    image: '/images/products/metabo-jar.png'
  }
];
