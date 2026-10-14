using DapperApp.Web.Context;
using DapperApp.Web.Services.Categories;
using DapperApp.Web.Services.Products;

namespace DapperApp.Web.Extensions
{
    public static class ServiceRegistrations //Extension method yaptık ve Program.cs dosyasında çağırdık.
                                             //Bu sayede daha okunabilir ve anlaşılır bir kod yapısı elde ettik.
    {
        public static void RegisterServices(this IServiceCollection services)
        {
            services.AddScoped<AppDbContext>();
            services.AddScoped<ICategoryService, CategoryService>();
            services.AddScoped<IProductService, ProductService>();
        }
    }
}
