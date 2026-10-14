using DapperApp.Web.DTOs.Categories;
using DapperApp.Web.Services.Categories;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace DapperApp.Web.Areas.Admin.Controllers
{
    [Area("Admin")]
    //Parantez içinde primary constructor() yazıyoruz. 
    public class CategoryController(ICategoryService _categoryService) : Controller
    {
        public async Task<IActionResult> Index()
        {
           var categories = await _categoryService.GetAllCategoriesAsync();
            return View(categories);
        }

        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateCategoryDto createCategoryDto)
        {
            await _categoryService.CreateCategoryAsync(createCategoryDto);
            return RedirectToAction(nameof(Index));
        }


        public async Task<IActionResult> Update(int id)
        {
            var category = await _categoryService.GetCategoryByIdAsync(id);
            if (category == null)
            {
                return NotFound();
            }
            var updateCategoryDto = new UpdateCategoryDto
            {
                CategoryId = category.CategoryId,
                Name = category.Name
            };
            return View(updateCategoryDto);

        }

        [HttpPost]
        public async Task<IActionResult> Update(UpdateCategoryDto updateCategoryDto)
        {
            await _categoryService.UpdateCategoryAsync(updateCategoryDto);
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        public async Task<IActionResult> Delete(int id)
        {
            await _categoryService.DeleteCategoryAsync(id);
            return RedirectToAction(nameof(Index));
        }
    }
}
