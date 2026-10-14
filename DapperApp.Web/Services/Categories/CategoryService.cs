using Dapper;
using DapperApp.Web.Context;
using DapperApp.Web.DTOs.Categories;

namespace DapperApp.Web.Services.Categories
{
    public class CategoryService : ICategoryService
    {
        private readonly AppDbContext _context;

        public CategoryService(AppDbContext context)
        {
            _context = context;
        }

        public Task<IEnumerable<ResultCategoryDto>> GetAllCategoriesAsync()
        {
            string query = "SELECT * FROM Categories";

            var connection = _context.CreateConnection();

            return connection.QueryAsync<ResultCategoryDto>(query);
        }

        public async Task<ResultCategoryDto> GetCategoryByIdAsync(int categoryId)
        {
            string query = "SELECT * FROM Categories WHERE CategoryId = @CategoryId";

            var parameters = new DynamicParameters();
            parameters.Add(@"CategoryId", categoryId);

            var connection = _context.CreateConnection();

            return await connection.QueryFirstOrDefaultAsync<ResultCategoryDto>(query, parameters);
        }
        public async Task CreateCategoryAsync(CreateCategoryDto createCategoryDto)
        {
          string query = "INSERT INTO Categories (Name) VALUES (@Name)";
            var parameters = new DynamicParameters();
            parameters.Add("@Name", createCategoryDto.Name);

            var connection = _context.CreateConnection();
            
            await connection.ExecuteAsync(query, parameters);
        }

        public async Task UpdateCategoryAsync(UpdateCategoryDto updateCategoryDto)
        {
            string query = "UPDATE Categories SET Name = @Name WHERE CategoryId = @CategoryId";
            var parameters = new DynamicParameters();
            parameters.Add("@CategoryId", updateCategoryDto.CategoryId);
            parameters.Add("@Name", updateCategoryDto.Name);

            var connection = _context.CreateConnection();
            await connection.ExecuteAsync(query, parameters);
        }
       
        public async Task DeleteCategoryAsync (int categoryId)
        {
            string query = "DELETE FROM Categories WHERE CategoryId = @CategoryId";
            var parameters = new DynamicParameters();
            parameters.Add("@CategoryId", categoryId);

            var connection = _context.CreateConnection();
            await connection.ExecuteAsync(query, parameters);

        }

        
    }
}
