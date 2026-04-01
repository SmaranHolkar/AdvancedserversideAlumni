// Defines the OpenAPI/Swagger specification for the Alumni Influencers API
// and exports it to be served via swagger-ui-express for API documentation.
const swaggerUi = require('swagger-ui-express');

// Swagger document definition
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Alumni Influencers API',
    version: '1.0.0',
    description: 'API for Alumni Influencers platform. Provides endpoints for Alumni Registration, Profile Management, and Bidding.',
  },
  servers: [{ url: 'http://localhost:5001' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    }
  },
  paths: {
    '/alumni/create': {
      post: {
        summary: 'Register a new alumni',
        requestBody: {
          content: { 'application/json': { schema: { type: 'object', properties: { 
            fn: {type:'string'}, sn: {type:'string'}, email: {type:'string'}, password: {type:'string'} 
          }}}}
        },
        responses: { '200': { description: 'Success' } }
      }  
    },
    '/alumni/retrieveByEmail': {
        post: {
            summary: 'Login route',
            requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { email: {type:'string'}, password: {type:'string'} }}}} },
            responses: { '200': { description: 'Returns a token' } }
        }
    },
    '/alumni/aluminiOfTheDay': {
        get: {
            summary: 'Get Alumni of the Day',
            responses: { '200': { description: 'Returns the featured alumni for today' } }
        }
    },
    '/bid/makebid': {
        post: {
            summary: 'Place a bid for exclusive 24-hour featured slot',
            security: [{ bearerAuth: [] }],
            requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { bidamount: {type:'number'} }}}} },
            responses: { '200': { description: 'Returns whether the bid is currently winning or losing' } }
        }
    },
    '/alumni/profile/degrees': {
        post: {
            summary: 'Add an academic degree',
            security: [{ bearerAuth: [] }],
            requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { degreeName: {type:'string'}, institutionUrl: {type:'string'}, completionDate: {type:'string'} }}}} },
            responses: { '200': { description: 'Success' } }
        }
    },
    '/alumni/profile/certifications': {
        post: {
            summary: 'Add a professional certification',
            security: [{ bearerAuth: [] }],
            requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { certName: {type:'string'}, certUrl: {type:'string'}, completionDate: {type:'string'} }}}} },
            responses: { '200': { description: 'Success' } }
        }
    },
    '/alumni/profile/employment': {
        post: {
            summary: 'Add employment history',
            security: [{ bearerAuth: [] }],
            requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { companyName: {type:'string'}, role: {type:'string'}, startDate: {type:'string'}, endDate: {type:'string'} }}}} },
            responses: { '200': { description: 'Success' } }
        }
    }
  }
};

module.exports = {
  serve: swaggerUi.serve,
  setup: swaggerUi.setup(swaggerDocument),
};
