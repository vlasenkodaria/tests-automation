import { faker } from '@faker-js/faker';

export function generateUser() {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    username: `${faker.internet.username({ firstName, lastName })}_${faker.string.alphanumeric(4)}`,
    password: `Test@${faker.string.numeric(5)}!`,
    firstName,
    lastName,
    email: faker.internet.email({ firstName, lastName }),
  };
}

export const STATIC_USER = {
  username: process.env.TEST_USERNAME ?? 'pw_auto_daria',
  password: process.env.TEST_PASSWORD ?? 'Test@12345!',
};
