import { ENV } from './env';

export const TEST_USERS = {
  STANDARD: {
    username: ENV.username,
    password: ENV.password,
  },
  LOCKED_OUT: {
    username: 'locked_out_user',
    password: ENV.password,
  },
  PROBLEM: {
    username: 'problem_user',
    password: ENV.password,
  },
  INVALID: {
    username: 'invalid_user',
    password: 'wrong_password',
  },
};

export const ERROR_MESSAGES = {
  LOCKED_OUT: 'Epic sadface: Sorry, this user has been locked out.',
  INVALID_CREDENTIALS: 'Epic sadface: Username and password do not match any user in this service',
  USERNAME_REQUIRED: 'Epic sadface: Username is required',
  PASSWORD_REQUIRED: 'Epic sadface: Password is required',
  FIRST_NAME_REQUIRED: 'Error: First Name is required',
  LAST_NAME_REQUIRED: 'Error: Last Name is required',
  POSTAL_CODE_REQUIRED: 'Error: Postal Code is required',
};

export const PRODUCTS = {
  BACKPACK: 'Sauce Labs Backpack',
  BIKE_LIGHT: 'Sauce Labs Bike Light',
  BOLT_TSHIRT: 'Sauce Labs Bolt T-Shirt',
  FLEECE_JACKET: 'Sauce Labs Fleece Jacket',
  ONESIE: 'Sauce Labs Onesie',
  RED_TSHIRT: 'Test.allTheThings() T-Shirt (Red)',
};

export const CHECKOUT_INFO = {
  VALID: {
    firstName: 'Shri',
    lastName: 'QA',
    postalCode: '560001',
  },
};
