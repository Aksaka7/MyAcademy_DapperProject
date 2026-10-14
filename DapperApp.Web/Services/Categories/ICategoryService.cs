using DapperApp.Web.DTOs.Categories;

namespace DapperApp.Web.Services.Categories
{
    public interface ICategoryService
    {
        Task<IEnumerable<ResultCategoryDto>> GetAllCategoriesAsync();
        Task<ResultCategoryDto> GetCategoryByIdAsync(int categoryId);
        Task CreateCategoryAsync(CreateCategoryDto createCategoryDto);
        Task UpdateCategoryAsync(UpdateCategoryDto updateCategoryDto);
        Task DeleteCategoryAsync(int categoryId);
    }
}
