import MerchantRule from "../models/MerchantRule.js";
import Category from "../models/Category.js";

export const categorizeTransaction = async (transaction) => {
    const rule = await MerchantRule.findOne({
        userId: transaction.userId,
        merchantKey: transaction.merchantKey,
        enabled: true
    })

    if(!rule){
        transaction.categoryId = null,
        transaction.status =  "pending"

        await transaction.save()

        return {
            transaction,
            autoCategorized: false
        }
    }

    const category = await Category.findOne({
        _id: rule.categoryId,
        userId: transaction.userId
    })

    if(!category){
        transaction.categoryId = null,
        transaction.status = "pending"

        await transaction.save()

        return {
            transaction,
            autoCategorized: false
        }
    }

    transaction.categoryId = category._id
    transaction.status = "categorized"

    await transaction.save()

    return {
        transaction,
        autoCategorized: true,
        category: category.name
    }
}