using Microsoft.Data.SqlClient;
using System.Data;

namespace DapperApp.Web.Context
{
    public class AppDbContext
    {
        private readonly string _connectionString;

        public AppDbContext(IConfiguration configuration)
        { //appsettings.json dosyasındaki connection stringi okumak için IConfiguration kullanıyoruz
            _connectionString = configuration.GetConnectionString("SqlConnection");
        }

        public IDbConnection CreateConnection() => new SqlConnection(_connectionString);
    }
}
