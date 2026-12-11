const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Sistem Inventaris Sekolah API',
    version: '1.0.0',
    description:
      'Dokumentasi API untuk manajemen kategori, barang, peminjaman (loan), pengembalian (return), activity log, dan callback eksternal.'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local Development Server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      },
      apiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key'
      }
    }
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Cek status server',
        responses: {
          200: { description: 'Server berjalan normal' }
        }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrasi akun user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Budi Siswa' },
                  email: { type: 'string', example: 'budi@sekolah.sch.id' },
                  password: { type: 'string', example: 'Password123!' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Registrasi berhasil' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login dan ambil JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@sekolah.sch.id' },
                  password: { type: 'string', example: 'Admin123!' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Login berhasil' }
        }
      }
    },
    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'Ambil daftar kategori',
        responses: { 200: { description: 'Daftar kategori' } }
      },
      post: {
        tags: ['Categories'],
        summary: 'Buat kategori baru (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Elektronik' },
                  description: { type: 'string', example: 'Peralatan elektronik sekolah' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Kategori dibuat' } }
      }
    },
    '/api/items': {
      get: {
        tags: ['Items'],
        summary: 'Daftar barang dengan pagination, filter, sort, dan search',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          {
            name: 'condition',
            in: 'query',
            schema: { type: 'string', enum: ['good', 'minor_damage', 'major_damage'] }
          },
          { name: 'sort', in: 'query', schema: { type: 'string', example: '-stock' } },
          { name: 'page', in: 'query', schema: { type: 'integer', example: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', example: 10 } }
        ],
        responses: { 200: { description: 'Daftar barang terpaginasi' } }
      },
      post: {
        tags: ['Items'],
        summary: 'Tambah barang baru (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'description', 'stock', 'category'],
                properties: {
                  name: { type: 'string', example: 'Proyektor Epson' },
                  description: { type: 'string', example: 'Proyektor ruang kelas' },
                  stock: { type: 'integer', example: 5 },
                  condition: { type: 'string', example: 'good' },
                  category: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d1' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Barang berhasil ditambahkan' } }
      }
    },
    '/api/loans': {
      get: {
        tags: ['Loans'],
        summary: 'Daftar seluruh peminjaman (Admin)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Daftar semua loan' } }
      },
      post: {
        tags: ['Loans'],
        summary: 'Ajukan peminjaman barang (status pending)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['itemId', 'quantity', 'dueDate'],
                properties: {
                  itemId: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d1' },
                  quantity: { type: 'integer', example: 1 },
                  dueDate: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-12-20T10:00:00.000Z'
                  },
                  notes: { type: 'string', example: 'Untuk presentasi kelas' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Pengajuan peminjaman dibuat' } }
      }
    },
    '/api/loans/my': {
      get: {
        tags: ['Loans'],
        summary: 'Riwayat peminjaman milik sendiri',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Riwayat loan user' } }
      }
    },
    '/api/loans/{id}/status': {
      patch: {
        tags: ['Loans'],
        summary: 'Verifikasi status peminjaman: approved / rejected (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: {
                    type: 'string',
                    enum: ['approved', 'rejected', 'borrowed', 'returned', 'overdue']
                  },
                  notes: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Status peminjaman diperbarui' } }
      }
    },
    '/api/returns': {
      get: {
        tags: ['Returns'],
        summary: 'Daftar seluruh pengembalian (Admin)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Daftar semua return' } }
      },
      post: {
        tags: ['Returns'],
        summary: 'Ajukan pengembalian barang',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['loanId'],
                properties: {
                  loanId: { type: 'string', example: '65f1a2b3c4d5e6f7a8b9c0d2' },
                  condition: {
                    type: 'string',
                    enum: ['good', 'minor_damage', 'major_damage']
                  },
                  notes: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Pengajuan pengembalian dikirim' } }
      }
    },
    '/api/returns/my': {
      get: {
        tags: ['Returns'],
        summary: 'Riwayat pengembalian milik sendiri',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Riwayat return user' } }
      }
    },
    '/api/returns/{id}/verify': {
      patch: {
        tags: ['Returns'],
        summary: 'Verifikasi pengembalian: verified / rejected (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ['verified', 'rejected'] },
                  notes: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Pengembalian diverifikasi' } }
      }
    },
    '/api/activity-logs': {
      get: {
        tags: ['Activity Logs'],
        summary:
          'Daftar activity log dengan filter source, activityType, startDate, endDate (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'source',
            in: 'query',
            schema: { type: 'string', enum: ['internal', 'external'] }
          },
          { name: 'activityType', in: 'query', schema: { type: 'string' } },
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } }
        ],
        responses: { 200: { description: 'Daftar activity log' } }
      }
    },
    '/api/external/activity': {
      post: {
        tags: ['External Callback'],
        summary: 'Catat aktivitas dari sistem eksternal sekolah (x-api-key)',
        security: [{ apiKeyAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['activityType', 'description'],
                properties: {
                  activityType: { type: 'string', example: 'attendance_sync' },
                  description: {
                    type: 'string',
                    example: 'Sinkronisasi absensi lab komputer'
                  }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Log aktivitas eksternal tercatat' } }
      }
    }
  }
};

module.exports = swaggerSpec;