import {TestEnvironment} from 'jest-environment-jsdom';

// jsdom does not implement fetch, so tests borrow it from Node. The abort classes have to come
// from Node as well, because its Request rejects an AbortSignal created by jsdom.
const nodeGlobals = {AbortController, AbortSignal, fetch, Headers, Request, Response};

export default class JsdomWithFetchEnvironment extends TestEnvironment {
  async setup() {
    await super.setup();
    Object.assign(this.global, nodeGlobals);
  }
}
