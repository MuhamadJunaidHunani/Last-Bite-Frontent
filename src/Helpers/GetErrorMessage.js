const getErrorMessage = (error) => error?.response?.data?.message || 'Could not reach the server. Please try again.';

export default getErrorMessage;
