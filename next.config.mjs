const backend = (process.env.API_SERVER_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');

const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/api/:path*', destination: backend + '/api/:path*' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
