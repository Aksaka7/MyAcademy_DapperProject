using DapperApp.Web.DTOs.Products;

namespace DapperApp.Web.Services.Products
{
    public interface IProductService
    {
        Task<IEnumerable<ResultProductDto>> GetAllProductsAsync();
        Task<ResultProductDto> GetProductByIdAsync(int productId);
        Task CreateProductAsync(CreateProductDto createProductDto);
        Task UpdateProductAsync(UpdateProductDto updateProductDto);
        Task DeleteProductAsync(int productId);
        Task ChangeProductStatusAsync(int productId);
    }
}
