import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'E-Commerce API',
      version: '1.0.0',
      description: 'Comprehensive E-Commerce API with user management, product catalog, shopping cart, orders, payments, and shipping functionality',
      contact: {
        name: 'API Support',
        email: 'support@ecommerce.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Development server'
      },
      {
        url: 'https://api.ecommerce.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for user authentication'
        },
        TokenAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'token',
          description: 'Token for user authentication'
        },
        AdminAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for admin authentication'
        },
        ShipperAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for shipper authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID'
            },
            name: {
              type: 'string',
              description: 'User full name'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address'
            },
            phone: {
              type: 'string',
              description: 'User phone number'
            },
            avatar: {
              type: 'string',
              description: 'User avatar image URL'
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              description: 'User role'
            },
            isActive: {
              type: 'boolean',
              description: 'User account status'
            },
            cartData: {
              type: 'object',
              description: 'User cart data'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation date'
            }
          }
        },
        Product: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Product ID'
            },
            name: {
              type: 'string',
              description: 'Product name'
            },
            description: {
              type: 'string',
              description: 'Product description'
            },
            price: {
              type: 'number',
              description: 'Product price'
            },
            originalPrice: {
              type: 'number',
              description: 'Original price before discount'
            },
            salePrice: {
              type: 'number',
              description: 'Sale price'
            },
            discountPercentage: {
              type: 'number',
              description: 'Discount percentage'
            },
            images: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Product image URLs'
            },
            category: {
              type: 'string',
              description: 'Product category'
            },
            subCategory: {
              type: 'string',
              description: 'Product subcategory'
            },
            sizes: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Available sizes'
            },
            bestseller: {
              type: 'boolean',
              description: 'Is bestseller product'
            },
            isOnSale: {
              type: 'boolean',
              description: 'Is product on sale'
            },
            stock: {
              type: 'number',
              description: 'Available stock quantity'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Product creation date'
            }
          }
        },
        Order: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Order ID'
            },
            userId: {
              type: 'string',
              description: 'User ID who placed the order'
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  _id: {
                    type: 'string',
                    description: 'Product ID'
                  },
                  name: {
                    type: 'string',
                    description: 'Product name'
                  },
                  price: {
                    type: 'number',
                    description: 'Product price'
                  },
                  quantity: {
                    type: 'number',
                    description: 'Quantity ordered'
                  },
                  size: {
                    type: 'string',
                    description: 'Product size'
                  },
                  image: {
                    type: 'string',
                    description: 'Product image URL'
                  }
                }
              }
            },
            amount: {
              type: 'number',
              description: 'Total order amount'
            },
            address: {
              type: 'object',
              properties: {
                firstName: { type: 'string' },
                lastName: { type: 'string' },
                email: { type: 'string' },
                street: { type: 'string' },
                city: { type: 'string' },
                state: { type: 'string' },
                zipcode: { type: 'string' },
                country: { type: 'string' },
                phone: { type: 'string' }
              }
            },
            status: {
              type: 'string',
              enum: ['Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered', 'Cancelled'],
              description: 'Order status'
            },
            paymentMethod: {
              type: 'string',
              enum: ['COD', 'Stripe'],
              description: 'Payment method'
            },
            payment: {
              type: 'boolean',
              description: 'Payment status'
            },
            assignedShipper: {
              type: 'string',
              description: 'Assigned shipper ID'
            },
            trackingTimeline: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  status: { type: 'string' },
                  timestamp: { type: 'string', format: 'date-time' },
                  location: { type: 'string' },
                  description: { type: 'string' }
                }
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Order creation date'
            }
          }
        },
        Shipper: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Shipper ID'
            },
            name: {
              type: 'string',
              description: 'Shipper full name'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Shipper email'
            },
            phone: {
              type: 'string',
              description: 'Shipper phone number'
            },
            vehicleType: {
              type: 'string',
              description: 'Vehicle type used for delivery'
            },
            licensePlate: {
              type: 'string',
              description: 'Vehicle license plate'
            },
            area: {
              type: 'string',
              description: 'Assigned delivery area'
            },
            status: {
              type: 'string',
              enum: ['available', 'busy', 'offline'],
              description: 'Shipper status'
            },
            currentLocation: {
              type: 'object',
              properties: {
                latitude: { type: 'number' },
                longitude: { type: 'number' },
                address: { type: 'string' }
              }
            },
            isActive: {
              type: 'boolean',
              description: 'Shipper account status'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation date'
            }
          }
        },
        Coupon: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Coupon ID'
            },
            code: {
              type: 'string',
              description: 'Unique coupon code'
            },
            description: {
              type: 'string',
              description: 'Coupon description'
            },
            discountType: {
              type: 'string',
              enum: ['percentage', 'fixed'],
              description: 'Type of discount'
            },
            discountValue: {
              type: 'number',
              description: 'Discount value (percentage or fixed amount)'
            },
            minOrderAmount: {
              type: 'number',
              description: 'Minimum order amount required'
            },
            maxDiscountAmount: {
              type: 'number',
              description: 'Maximum discount amount (for percentage coupons)'
            },
            expiryDate: {
              type: 'string',
              format: 'date-time',
              description: 'Coupon expiry date'
            },
            usageLimit: {
              type: 'number',
              description: 'Maximum number of times coupon can be used'
            },
            usedCount: {
              type: 'number',
              description: 'Number of times coupon has been used'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether coupon is active'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Coupon creation date'
            }
          }
        },
        Review: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Review ID'
            },
            userId: {
              type: 'string',
              description: 'User ID who wrote the review'
            },
            productId: {
              type: 'string',
              description: 'Product ID being reviewed'
            },
            orderId: {
              type: 'string',
              description: 'Order ID (for verified purchases)'
            },
            rating: {
              type: 'number',
              minimum: 1,
              maximum: 5,
              description: 'Rating from 1 to 5 stars'
            },
            title: {
              type: 'string',
              description: 'Review title'
            },
            comment: {
              type: 'string',
              description: 'Review comment/text'
            },
            images: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Review images URLs'
            },
            helpfulCount: {
              type: 'number',
              description: 'Number of users who found this review helpful'
            },
            status: {
              type: 'string',
              enum: ['pending', 'approved', 'rejected'],
              description: 'Review moderation status'
            },
            isVerifiedPurchase: {
              type: 'boolean',
              description: 'Whether this is a verified purchase review'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Review creation date'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Review last update date'
            }
          }
        },
        Newsletter: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Newsletter subscription ID'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Subscriber email address'
            },
            name: {
              type: 'string',
              description: 'Subscriber name'
            },
            isActive: {
              type: 'boolean',
              description: 'Subscription status'
            },
            preferences: {
              type: 'object',
              properties: {
                promotions: {
                  type: 'boolean',
                  description: 'Receive promotional emails'
                },
                newProducts: {
                  type: 'boolean',
                  description: 'Receive new product announcements'
                },
                weeklyDigest: {
                  type: 'boolean',
                  description: 'Receive weekly digest emails'
                }
              },
              description: 'Email preferences'
            },
            frequency: {
              type: 'string',
              enum: ['daily', 'weekly', 'monthly'],
              description: 'Email frequency preference'
            },
            subscribedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Subscription date'
            },
            unsubscribedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Unsubscription date (if unsubscribed)'
            },
            lastEmailSent: {
              type: 'string',
              format: 'date-time',
              description: 'Last email sent date'
            }
          }
        },
        Wishlist: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Wishlist ID'
            },
            userId: {
              type: 'string',
              description: 'User ID who owns the wishlist'
            },
            products: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: {
                    type: 'string',
                    description: 'Product ID'
                  },
                  addedAt: {
                    type: 'string',
                    format: 'date-time',
                    description: 'Date when product was added to wishlist'
                  }
                }
              },
              description: 'List of products in wishlist'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Wishlist creation date'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Wishlist last update date'
            }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Operation success status'
            },
            message: {
              type: 'string',
              description: 'Response message'
            },
            data: {
              type: 'object',
              description: 'Response data'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Error message'
            },
            error: {
              type: 'string',
              description: 'Detailed error information'
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Authentication information is missing or invalid',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Not Authorized Login Again'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation error in request data',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Validation failed',
                error: 'Required fields are missing'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Resource not found'
              }
            }
          }
        },
        ServerError: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Internal server error'
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User and admin authentication endpoints'
      },
      {
        name: 'Users',
        description: 'User management endpoints'
      },
      {
        name: 'Products',
        description: 'Product catalog management'
      },
      {
        name: 'Cart',
        description: 'Shopping cart operations'
      },
      {
        name: 'Orders',
        description: 'Order management and tracking'
      },
      {
        name: 'Payments',
        description: 'Payment processing endpoints'
      },
      {
        name: 'Shipping',
        description: 'Shipper and delivery management'
      },
      {
        name: 'Reviews',
        description: 'Product reviews and ratings'
      },
      {
        name: 'Wishlist',
        description: 'User wishlist management'
      },
      {
        name: 'Coupons',
        description: 'Discount coupons management'
      },
      {
        name: 'Newsletter',
        description: 'Email subscription management'
      },
      {
        name: 'Chatbot',
        description: 'Chatbot and customer support'
      },
      {
        name: 'Dashboard',
        description: 'Admin dashboard and analytics'
      },
      {
        name: 'Inventory',
        description: 'Inventory management'
      }
    ]
  },
  apis: [
    './routes/*.js',
    './controllers/*.js',
    './models/*.js'
  ]
};

const specs = swaggerJsdoc(options);

export { specs, swaggerUi };