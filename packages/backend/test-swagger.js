import swaggerJsdoc from 'swagger-jsdoc';
import { swaggerOptions } from './src/docs/swagger.config.js';

console.log('Testing Swagger configuration...');
try {
  const spec = swaggerJsdoc(swaggerOptions);
  console.log('✓ Swagger spec generated successfully');
  console.log(`✓ API Title: ${spec.info.title}`);
  console.log(`✓ API Version: ${spec.info.version}`);
  console.log(`✓ Servers: ${spec.servers.length}`);
  console.log(`✓ Tags: ${spec.tags.length}`);
  console.log(`✓ Paths found: ${Object.keys(spec.paths || {}).length}`);
  process.exit(0);
} catch (error) {
  console.error('✗ Error:', error.message);
  process.exit(1);
}
