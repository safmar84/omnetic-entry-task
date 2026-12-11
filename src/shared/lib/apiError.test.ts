import {fieldError, hasStatus, parseApiError} from './apiError';

describe('parseApiError', () => {
  it('reads the message and field violations of a validation error', () => {
    const error = {
      status: 422,
      data: {error: 'Validation failed.', violations: {title: ['This value should not be blank.']}},
    };

    expect(parseApiError(error)).toEqual({
      status: 422,
      message: 'Validation failed.',
      violations: {title: ['This value should not be blank.']},
    });
  });

  it('handles a network error without a body', () => {
    expect(parseApiError({status: 'FETCH_ERROR', error: 'TypeError: Failed to fetch'})).toEqual({
      status: 'FETCH_ERROR',
      message: undefined,
      violations: {},
    });
  });

  it('ignores anything that is not an error object', () => {
    expect(parseApiError(undefined)).toBeUndefined();
    expect(parseApiError('boom')).toBeUndefined();
  });

  it('drops violation entries of an unexpected shape', () => {
    const error = {status: 422, data: {violations: {title: 'not a list', username: [1, 'Taken.']}}};

    expect(parseApiError(error)?.violations).toEqual({username: ['Taken.']});
  });
});

describe('fieldError', () => {
  it('returns the first message for a field, or nothing', () => {
    const error = {status: 422, data: {violations: {username: ['Too short.', 'Invalid.']}}};

    expect(fieldError(error, 'username')).toBe('Too short.');
    expect(fieldError(error, 'password')).toBeUndefined();
  });
});

describe('hasStatus', () => {
  it('compares the HTTP status', () => {
    expect(hasStatus({status: 401, data: {error: 'Authentication required.'}}, 401)).toBe(true);
    expect(hasStatus({status: 404}, 401)).toBe(false);
    expect(hasStatus(undefined, 401)).toBe(false);
  });
});
