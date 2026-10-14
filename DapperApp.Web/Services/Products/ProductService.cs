using Dapper;
using DapperApp.Web.Context;
using DapperApp.Web.DTOs.Categories;
using DapperApp.Web.DTOs.Products;
using System.Data;

namespace DapperApp.Web.Services.Products
{
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;
        private readonly IDbConnection _db;

        public ProductService(AppDbContext context)
        {
            _context = context;
            _db = _context.CreateConnection();
        }

        public async Task<IEnumerable<ResultProductDto>> GetAllProductsAsync()
        {
            string query = @"SELECT p.ProductId, p.Name, p.Price, p.Stock, p.ImageUrl, p.IsActive, p.CategoryId,
                            c.CategoryId, c.Name
                     FROM Products p
                     INNER JOIN Categories c ON c.CategoryId = p.CategoryId
                     ORDER BY p.ProductId DESC";

            return await _db.QueryAsync<ResultProductDto, ResultCategoryDto, ResultProductDto>(
                query,
                (product, category) =>
                {
                    product.Category = category;
                    return product;
                },
                splitOn: "CategoryId");
        }


        public async Task<ResultProductDto> GetProductByIdAsync(int productId)
        {
            string query = @"SELECT p.ProductId, p.Name, p.Price, p.Stock, p.ImageUrl, p.IsActive, p.CategoryId,
                            c.CategoryId, c.Name
                     FROM Products p
                     INNER JOIN Categories c ON c.CategoryId = p.CategoryId
                     WHERE p.ProductId = @ProductId";

            var parameters = new DynamicParameters();
            parameters.Add("@ProductId", productId);

            var result = await _db.QueryAsync<ResultProductDto, ResultCategoryDto, ResultProductDto>(
                query,
                (product, category) =>
                {
                    product.Category = category;
                    return product;
                },
                parameters,
                splitOn: "CategoryId");

            return result.FirstOrDefault();
        }


        public async Task CreateProductAsync(CreateProductDto createProductDto)
        {
            string query = @"INSERT INTO Products (Name, Price, Stock, ImageUrl, IsActive, CategoryId)
                             VALUES (@Name, @Price, @Stock, @ImageUrl, @IsActive, @CategoryId)";

            var parameters = new DynamicParameters(createProductDto);
            await _db.ExecuteAsync(query, parameters);

        }

        public async Task UpdateProductAsync(UpdateProductDto updateProductDto)
        {
            string query = @"UPDATE Products
                             SET Name = @Name,
                                 Price = @Price,
                                 Stock = @Stock,
                                 ImageUrl = @ImageUrl,
                                 IsActive = @IsActive,
                                 CategoryId = @CategoryId
                             WHERE ProductId = @ProductId";

            var parameters = new DynamicParameters();
            parameters.Add("@ProductId", updateProductDto.ProductId);
            parameters.Add("@Name", updateProductDto.Name);
            parameters.Add("@Price", updateProductDto.Price);
            parameters.Add("@Stock", updateProductDto.Stock);
            parameters.Add("@ImageUrl", updateProductDto.ImageUrl);
            parameters.Add("@IsActive", updateProductDto.IsActive);
            parameters.Add("@CategoryId", updateProductDto.CategoryId);

            using var connection = _context.CreateConnection();
            await connection.ExecuteAsync(query, parameters);
        }

        public async Task DeleteProductAsync(int productId)
        {
            string query = "DELETE FROM Products WHERE ProductId = @ProductId";

            var parameters = new DynamicParameters();
            parameters.Add("@ProductId", productId);

            await _db.ExecuteAsync(query, parameters);
        }


        public async Task ChangeProductStatusAsync(int productId)
        {
            var product = await GetProductByIdAsync(productId); // Güvenlik için bu kısım önemli, çünkü ürünün mevcut durumunu kontrol ediyoruz.

            if (product == null)
            {
                return;
            }

            var parameters = new DynamicParameters();
            parameters.Add("@ProductId", productId);

            if (product.IsActive)
            {
                parameters.Add("@IsActive", false);
            }
            else
            {
                parameters.Add("@IsActive", true);
            }

            string query = "UPDATE Products SET IsActive = @IsActive WHERE ProductId = @ProductId";

            await _db.ExecuteAsync(query, parameters);
        }


    }
}
