// Defines the Swagger specification for the Analytics Intelligence API
// and exports it to be served via swagger-ui-express for API documentation.
const swaggerUi = require('swagger-ui-express');

// Swagger document definition
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Analytics Intelligence API',
    version: '1.0.0',
    description: 'API for analytics registration, profile records, and insights request management.',
  },
  servers: [{ url: 'http://localhost:5001' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    }
  },
  paths: {
    '/analytics/register': {
      post: {
        summary: 'Register a new analytics profile',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object', properties: {
                  fn: { type: 'string' }, sn: { type: 'string' }, email: { type: 'string' }, password: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Success' } }
      }
    },
    '/analytics/login': {
      post: {
        summary: 'Login route',
        requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } } } } } },
        responses: { '200': { description: 'Returns a token' } }
      }
    },
    '/analytics/featured': {
      get: {
        summary: 'Get featured analyst insight',
        responses: { '200': { description: 'Returns the current featured analytics profile' } }
      }
    },
    '/analytics/data': {
      get: {
        summary: 'Get aggregated alumni analytics data',
        description: 'Requires a valid JWT session cookie. Returns degrees, certifications, courses and employment records for all alumni.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Returns analytics dataset' },
          '302': { description: 'Redirects to login if JWT is missing or invalid' }
        }
      }
    },
    '/analytics/logout': {
      get: {
        summary: 'Logout — clears JWT cookies and redirects to login',
        responses: { '302': { description: 'Redirects to login page' } }
      }
    }
  }
};

module.exports = {
  serve: swaggerUi.serve,
  setup: swaggerUi.setup(swaggerDocument),
};
