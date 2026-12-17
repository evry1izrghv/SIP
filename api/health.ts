import {createVercelHandler} from '../server/vercelHandler';

const handler = createVercelHandler('/api/health');
export default handler;
